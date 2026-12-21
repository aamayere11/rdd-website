
import clientPromise from "@/lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET ALL NEWS
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("rddwebsite");

    const news = await db
      .collection("news")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(news);
  } catch (error) {
    console.error("GET News Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch news" },
      { status: 500 }
    );
  }
}

// ADD NEWS
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const title = body.title?.trim();
    const content = body.content?.trim();
    const image = body.image?.trim();

    if (!title || !content || !image) {
      return NextResponse.json(
        {
          success: false,
          message: "Title, content and image are required",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("rddwebsite");

    const result = await db.collection("news").insertOne({
      title,
      content,
      image,
      createdAt: new Date(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "News added successfully",
        id: result.insertedId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST News Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to add news" },
      { status: 500 }
    );
  }
}

// DELETE NEWS
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (typeof id !== "string" || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid news ID" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("rddwebsite");

    const result = await db.collection("news").deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "News not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "News deleted successfully",
    });
  } catch (error) {
    console.error("DELETE News Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete news" },
      { status: 500 }
    );
  }
}
