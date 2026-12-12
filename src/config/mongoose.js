import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectMongo() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000
  });
  console.log("MongoDB conectado.");
}

export async function disconnectMongo() {
  await mongoose.disconnect();
}
