// Backend (MongoDB) documents ko frontend ke types mein badalta hai.

export function mapId<T extends { _id: string }>(doc: T) {
  return { ...doc, id: doc._id };
}