import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Meetup } from "@/lib/events";
import { getMeetups, getNextMeetup, nextMeetup as fallbackNext } from "@/lib/events";

const RsvpContext = createContext<Meetup>(fallbackNext);

export function RsvpProvider({ children }: { children: ReactNode }) {
  const [defaultEvent, setDefaultEvent] = useState<Meetup>(fallbackNext);

  useEffect(() => {
    void getMeetups().then((list) => {
      const next = getNextMeetup(list);
      if (next) {
        setDefaultEvent(next);
      }
    });
  }, []);

  return <RsvpContext.Provider value={defaultEvent}>{children}</RsvpContext.Provider>;
}

export function useDefaultBookingEvent() {
  return useContext(RsvpContext);
}
