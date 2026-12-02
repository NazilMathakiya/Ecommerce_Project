
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";

export async function GET() {
  try {
    await connectToDatabase();

    return NextResponse.json({
      message: "MongoDB connected successfully",
      state: mongoose.connection.readyState,
    });
  } catch (error) {
    console.error("MongoDB connection error:", error);

    return NextResponse.json(
      { message: "Database connection failed" },
      { status: 500 }
    );
  }
}
