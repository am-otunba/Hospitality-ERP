import { prisma } from "@/lib/prisma";
import { createRoomSchema, updateRoomSchema } from "@/lib/validations/room";

export class RoomServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RoomServiceError";
  }
}

const roomSelect = {
  id: true,
  roomNumber: true,
  type: true,
  price: true,
  status: true,
  createdAt: true,
} as const;

/**
 * INTERNAL: determines availability from ACTIVE stays
 */
function deriveRoomAvailability(room: {
  status: string;
  stays: { id: string }[];
}) {
  if (room.status === "MAINTENANCE") return false;

  const hasActiveStay = room.stays.length > 0;

  return !hasActiveStay;
}

export async function createRoom(input: unknown) {
  const data = createRoomSchema.parse(input);

  const existingRoom = await prisma.room.findUnique({
    where: { roomNumber: data.roomNumber },
    select: { id: true },
  });

  if (existingRoom) {
    throw new RoomServiceError("A room with this number already exists.");
  }

  return prisma.room.create({
    data: {
      roomNumber: data.roomNumber,
      type: data.type,
      price: data.price,
      status: data.status,
    },
    select: roomSelect,
  });
}

export async function getRooms() {
  return prisma.room.findMany({
    orderBy: {
      roomNumber: "asc",
    },
    select: roomSelect,
  });
}

/**
 * NEW: rooms with computed availability
 */
export async function getRoomsWithAvailability() {
  const rooms = await prisma.room.findMany({
    orderBy: {
      roomNumber: "asc",
    },
    include: {
      stays: {
        where: {
          status: "ACTIVE",
        },
        select: { id: true },
      },
    },
  });

  return rooms.map((room) => {
    const isAvailable = deriveRoomAvailability(room);

    return {
      id: room.id,
      roomNumber: room.roomNumber,
      type: room.type,
      price: room.price,
      status: room.status,
      createdAt: room.createdAt,
      isAvailable,
    };
  });
}

/**
 * NEW: only available rooms
 */
export async function getAvailableRooms() {
  const rooms = await prisma.room.findMany({
    include: {
      stays: {
        where: {
          status: "ACTIVE",
        },
        select: { id: true },
      },
    },
  });

  return rooms
    .filter((room) => deriveRoomAvailability(room))
    .map((room) => ({
      id: room.id,
      roomNumber: room.roomNumber,
      type: room.type,
      price: room.price,
      status: room.status,
      createdAt: room.createdAt,
    }));
}

/**
 * NEW: single room availability check
 */
export async function isRoomAvailable(roomId: string) {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: {
      stays: {
        where: {
          status: "ACTIVE",
        },
        select: { id: true },
      },
    },
  });

  if (!room) {
    throw new RoomServiceError("Room not found.");
  }

  return deriveRoomAvailability(room);
}

export async function getRoomById(id: string) {
  const room = await prisma.room.findUnique({
    where: { id },
    select: roomSelect,
  });

  if (!room) {
    throw new RoomServiceError("Room not found.");
  }

  return room;
}

export async function updateRoom(id: string, input: unknown) {
  const data = updateRoomSchema.parse(input);

  const existingRoom = await prisma.room.findUnique({
    where: { id },
    select: {
      id: true,
      roomNumber: true,
      status: true,
    },
  });

  if (!existingRoom) {
    throw new RoomServiceError("Room not found.");
  }

  if (data.roomNumber && data.roomNumber !== existingRoom.roomNumber) {
    const duplicateRoom = await prisma.room.findUnique({
      where: { roomNumber: data.roomNumber },
      select: { id: true },
    });

    if (duplicateRoom) {
      throw new RoomServiceError("A room with this number already exists.");
    }
  }

  return prisma.room.update({
    where: { id },
    data,
    select: roomSelect,
  });
}