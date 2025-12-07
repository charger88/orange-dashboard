import { useEffect } from "react";
import { eventBus, type EventMap } from "~/utils/events-bus/event-bus";

export function useEventBus<K extends keyof EventMap>(
  event: K,
  handler: (payload: EventMap[K]) => void
) {
  useEffect(() => {
    const unsubscribe = eventBus.on(event, handler);
    return () => unsubscribe();
  }, [event, handler]);
}

export function emitEvent<K extends keyof EventMap>(event: K, payload: EventMap[K]) {
  eventBus.emit(event, payload);
}
