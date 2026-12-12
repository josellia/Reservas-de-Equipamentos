import mongoose from "mongoose";

const equipamentoSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  categoria: { type: String, required: true, enum: ["AUDIO", "VIDEO", "INFORMATICA"] },
  quantidade_disponivel: { type: Number, required: true, min: 0 },
  detalhes: { type: mongoose.Schema.Types.Mixed, default: {} }
}, {
  timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  versionKey: false
});

equipamentoSchema.index({ nome: "text" });

const Equipamento = mongoose.models.Equipamento
  ?? mongoose.model("Equipamento", equipamentoSchema);

export default Equipamento;
