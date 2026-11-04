export type SpreadCompleted = {
  scheme: "day" | "yesNo" | "three" | "question";
  question?: string;
  cards: { cardId: string; position: string }[];
  completedAt: string;
};

export type AppEvents = {
  "spread.completed": SpreadCompleted;
};

type Handler<K extends keyof AppEvents> = (payload: AppEvents[K]) => void;

export function createEventBus() {
  const listeners = new Map<keyof AppEvents, Set<Handler<keyof AppEvents>>>();

  return {
    on<K extends keyof AppEvents>(event: K, handler: Handler<K>): () => void {
      const bucket = listeners.get(event) ?? new Set();
      bucket.add(handler as Handler<keyof AppEvents>);
      listeners.set(event, bucket);
      return () => {
        bucket.delete(handler as Handler<keyof AppEvents>);
      };
    },
    emit<K extends keyof AppEvents>(event: K, payload: AppEvents[K]): void {
      const bucket = listeners.get(event);
      if (!bucket) {
        return;
      }
      for (const handler of bucket) {
        (handler as Handler<K>)(payload);
      }
    },
  };
}

export const eventBus = createEventBus();
