import { Op, fn, col } from "sequelize";
import sequelize from "../config/sequelize.js";
import { Participante, Espaco, Reserva } from "../models/relational/index.js";
import Equipamento from "../models/document/equipamento.model.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";
import { isValidObjectId } from "../utils/format.js";

const VALID_STATUSES = ["PENDENTE", "CONFIRMADA", "CANCELADA"];

export async function getReservationFormData(equipmentId) {
  if (!isValidObjectId(equipmentId)) throw new HttpError(404, "Equipamento não encontrado.");
  const [equipment, spaces] = await Promise.all([
    Equipamento.findById(equipmentId)
      .select("_id nome categoria quantidade_disponivel")
      .lean(),
    Espaco.findAll({ attributes: ["id", "nome"], order: [["nome", "ASC"]] })
  ]);
  if (!equipment) throw new HttpError(404, "Equipamento não encontrado.");
  return { equipment, spaces };
}

export async function createReservation({ equipmentId, dataUso, periodo, quantidade, espacoId }) {
  if (!isValidObjectId(equipmentId)) throw new HttpError(404, "Equipamento não encontrado.");

  const equipment = await Equipamento.findById(equipmentId)
    .select("_id nome categoria quantidade_disponivel")
    .lean();

  if (!equipment) throw new HttpError(404, "Equipamento não encontrado.");
  if (equipment.quantidade_disponivel === 0) {
    throw new HttpError(400, "Este equipamento está indisponível para reserva.");
  }

  const amount = Number(quantidade);
  const spaceId = Number(espacoId);
  if (!Number.isInteger(amount) || amount < 1 || amount > equipment.quantidade_disponivel) {
    throw new HttpError(400, "A quantidade deve ser maior que zero e não pode superar a disponibilidade exibida.");
  }
  if (!Number.isInteger(spaceId)) throw new HttpError(400, "Selecione um espaço válido.");
  if (!["MANHA", "TARDE", "NOITE"].includes(periodo)) throw new HttpError(400, "Selecione um período válido.");
  if (!dataUso || Number.isNaN(Date.parse(`${dataUso}T00:00:00`))) {
    throw new HttpError(400, "Informe uma data de uso válida.");
  }

  const participant = await Participante.findOne({ where: { email: env.seedParticipantEmail } });
  if (!participant) {
    throw new HttpError(400, `Participante simulado não encontrado. Verifique o e-mail ${env.seedParticipantEmail} e execute o povoamento.`);
  }

  const space = await Espaco.findByPk(spaceId);
  if (!space) throw new HttpError(400, "O espaço selecionado não existe.");

  const reservation = await Reserva.create({
    data_uso: dataUso,
    periodo,
    quantidade: amount,
    status: "PENDENTE",
    equipamento_mongodb_id: equipment._id.toString(),
    participante_id: participant.id,
    espaco_id: space.id
  });

  return { reservation, participant, space, equipment };
}

export async function getReservationConfirmation(id) {
  const reservation = await Reserva.findByPk(id, {
    include: [
      { model: Participante, as: "participante" },
      { model: Espaco, as: "espaco" }
    ]
  });
  if (!reservation) throw new HttpError(404, "Reserva não encontrada.");

  const equipment = await Equipamento.findById(reservation.equipamento_mongodb_id)
    .select("_id nome categoria quantidade_disponivel")
    .lean();

  return { reservation, participant: reservation.participante, space: reservation.espaco, equipment };
}

export async function listReservations() {
  const reservations = await Reserva.findAll({
    where: { status: { [Op.in]: VALID_STATUSES } },
    include: [
      { model: Participante, as: "participante", attributes: ["id", "nome", "email"] },
      { model: Espaco, as: "espaco", attributes: ["id", "nome", "localizacao"] }
    ],
    order: [["created_at", "DESC"]]
  });

  const ids = [...new Set(reservations.map((item) => item.equipamento_mongodb_id))];
  const equipment = ids.length
    ? await Equipamento.find({ _id: { $in: ids } }).select("_id nome categoria").lean()
    : [];
  const equipmentMap = new Map(equipment.map((item) => [item._id.toString(), item]));

  const spaces = await Espaco.findAll({
    attributes: [
      "id",
      "nome",
      [fn("COUNT", col("reservas.id")), "total_reservas"]
    ],
    include: [{
      model: Reserva,
      as: "reservas",
      attributes: [],
      required: false
    }],
    group: ["Espaco.id"],
    order: [["nome", "ASC"]],
    raw: true
  });

  return {
    reservations: reservations.map((item) => ({
      ...item.toJSON(),
      equipamento: equipmentMap.get(item.equipamento_mongodb_id) ?? null
    })),
    spaces
  };
}

export async function updateReservationStatus(id, status) {
  if (!VALID_STATUSES.includes(status)) throw new HttpError(400, "Status inválido.");
  const reservation = await Reserva.findByPk(id);
  if (!reservation) throw new HttpError(404, "Reserva não encontrada.");
  reservation.status = status;
  await reservation.save();
  return reservation;
}

export async function seedDatabases() {
  const [participantsCount, spacesCount, reservationsCount, equipmentCount] = await Promise.all([
    Participante.count(),
    Espaco.count(),
    Reserva.count(),
    Equipamento.countDocuments()
  ]);

  if (participantsCount || spacesCount || reservationsCount || equipmentCount) {
    throw new HttpError(409, "O povoamento é destinado a bancos vazios e deve ser executado uma única vez.");
  }

  const transaction = await sequelize.transaction();
  let insertedEquipmentIds = [];
  try {
    const participants = await Participante.bulkCreate([
      { nome: "João Silva", email: env.seedParticipantEmail, telefone: "(31) 99999-1111" },
      { nome: "Maria Souza", email: "maria.souza@exemplo.com", telefone: "(31) 99999-2222" },
      { nome: "Carlos Oliveira", email: "carlos.oliveira@exemplo.com" }
    ], { transaction });

    const spaces = await Espaco.bulkCreate([
      { nome: "Sala 01", localizacao: "Bloco A", capacidade_pessoas: 20 },
      { nome: "Auditório", localizacao: "Bloco B", capacidade_pessoas: 120 },
      { nome: "Laboratório", localizacao: "Bloco C", capacidade_pessoas: 30 }
    ], { transaction });

    const equipmentData = [
      { nome: "Caixa de Som JBL", categoria: "AUDIO", quantidade_disponivel: 0, detalhes: { potencia: "300W", conexoes: ["Bluetooth", "USB"] } },
      { nome: "Microfone sem Fio", categoria: "AUDIO", quantidade_disponivel: 2, detalhes: { tipo: "Dinâmico", alcance: "30m" } },
      { nome: "Mesa de Som", categoria: "AUDIO", quantidade_disponivel: 4, detalhes: { canais: 12, entradas: "XLR/P10" } },
      { nome: "Projetor Epson", categoria: "VIDEO", quantidade_disponivel: 2, detalhes: { resolucao: "Full HD", lumens: 3500 } },
      { nome: "Tela de Projeção", categoria: "VIDEO", quantidade_disponivel: 5, detalhes: { tamanho: "100 polegadas", formato: "16:9" } },
      { nome: "Webcam Logitech", categoria: "VIDEO", quantidade_disponivel: 0, detalhes: { resolucao: "4K", conexao: "USB-C" } },
      { nome: "Monitor 24 polegadas", categoria: "INFORMATICA", quantidade_disponivel: 3, detalhes: { resolucao: "Full HD", painel: "IPS" } },
      { nome: "Notebook Dell", categoria: "INFORMATICA", quantidade_disponivel: 5, detalhes: { processador: "Intel Core i7", memoria: "16GB", armazenamento: "512GB SSD" } },
      { nome: "Tablet Samsung", categoria: "INFORMATICA", quantidade_disponivel: 1, detalhes: { memoria: "8GB", armazenamento: "128GB" } },
      { nome: "Teclado e Mouse", categoria: "INFORMATICA", quantidade_disponivel: 6, detalhes: { tipo: "Sem fio", compatibilidade: "USB/Bluetooth" } }
    ];

    const equipment = await Equipamento.insertMany(equipmentData);
    insertedEquipmentIds = equipment.map((item) => item._id);

    const sampleReservations = [
      { data_uso: "2026-12-15", periodo: "MANHA", quantidade: 1, status: "PENDENTE", equipamento_mongodb_id: equipment[7]._id.toString(), participante_id: participants[0].id, espaco_id: spaces[0].id },
      { data_uso: "2026-12-16", periodo: "TARDE", quantidade: 1, status: "CONFIRMADA", equipamento_mongodb_id: equipment[3]._id.toString(), participante_id: participants[1].id, espaco_id: spaces[1].id },
      { data_uso: "2026-12-17", periodo: "NOITE", quantidade: 2, status: "CANCELADA", equipamento_mongodb_id: equipment[1]._id.toString(), participante_id: participants[2].id, espaco_id: spaces[2].id }
    ];

    await Reserva.bulkCreate(sampleReservations, { transaction });
    await transaction.commit();

    return { participantes: participants.length, espacos: spaces.length, equipamentos: equipment.length, reservas: sampleReservations.length };
  } catch (error) {
    await transaction.rollback();
    // Compensa a escrita no MongoDB caso a transação relacional falhe.
    if (insertedEquipmentIds.length) {
      await Equipamento.deleteMany({ _id: { $in: insertedEquipmentIds } });
    }
    throw error;
  }
}
