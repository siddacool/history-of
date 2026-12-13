import type { EraEvent, PointEvent, TimelineData } from '../types/timeline-event';

export const pointEventMock: PointEvent = {
  id: 'moon-landing',
  title: 'Apollo 11 Moon Landing',
  description: 'Neil Armstrong and Buzz Aldrin land on the Moon.',
  date: '1969-07-20T20:17:00',
};

export const eraEventMock: EraEvent = {
  id: 'cold-war',
  title: 'Cold War',
  description: 'Geopolitical tension between the Western and Eastern blocs.',
  start: '1947-03-12T00:00:00',
  end: '1991-12-26T00:00:00',
};

export const timelineDataMock: TimelineData = {
  pointEvents: [
    pointEventMock,
    {
      id: 'fall-of-berlin-wall',
      title: 'Fall of the Berlin Wall',
      description: 'The Berlin Wall opens, marking a turning point in the Cold War.',
      date: '1989-11-09T18:00:00',
    },
    {
      id: 'unix-epoch',
      title: 'Unix Epoch',
      description: 'The Unix epoch begins at 00:00:00 UTC.',
      date: '1970-01-01T00:00:00',
    },
  ],
  eras: [
    {
      id: 'world-war-2',
      title: 'World War II',
      description: "Global war involving most of the world's nations.",
      start: '1939-09-01T00:00:00',
      end: '1945-09-02T00:00:00',
    },
    eraEventMock,
  ],
};
