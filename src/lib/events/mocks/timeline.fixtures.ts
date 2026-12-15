import type { TimelineData } from '#lib/events';

export const timelineEmptyFixture: TimelineData = {
  pointEvents: [],
  eras: [],
};

export const timelineDenseOverlapFixture: TimelineData = {
  pointEvents: Array.from({ length: 24 }, (_, i) => {
    const year = 1900 + i * 2;
    return {
      id: `dense-point-${i + 1}`,
      title: `Event ${i + 1} (${year})`,
      date: `${String(year).padStart(4, '0')}-01-01T00:00:00`,
      description: `Dense overlap fixture event ${i + 1}.`,
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    };
  }),
  eras: [
    {
      id: 'dense-era-1',
      title: 'Early period',
      start: '1900-01-01T00:00:00',
      end: '1925-01-01T00:00:00',
      description: 'Dense era 1',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
    {
      id: 'dense-era-2',
      title: 'Overlap period',
      start: '1915-01-01T00:00:00',
      end: '1945-01-01T00:00:00',
      description: 'Dense era 2',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
    {
      id: 'dense-era-3',
      title: 'Late period',
      start: '1935-01-01T00:00:00',
      end: '1960-01-01T00:00:00',
      description: 'Dense era 3',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
  ],
};

export const timelineAncientFixture: TimelineData = {
  pointEvents: [
    {
      id: 'ancient-point-1',
      title: 'Founding of Rome (traditional)',
      date: '-0752-04-21T00:00:00',
      description: 'Ancient/BCE sample event.',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
    {
      id: 'ancient-point-2',
      title: 'Battle of Marathon',
      date: '-0489-09-01T00:00:00',
      description: 'Ancient/BCE sample event.',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
    {
      id: 'ancient-point-3',
      title: 'Fall of Western Roman Empire',
      date: '0476-09-04T00:00:00',
      description: 'Ancient sample event.',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
  ],
  eras: [
    {
      id: 'ancient-era-1',
      title: 'Roman Republic',
      start: '-0508-01-01T00:00:00',
      end: '-0026-01-01T00:00:00',
      description: 'Ancient era sample.',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
  ],
};

// Placeholder for future deep-time model (dinosaurs, geologic eras).
// Current schema is ISO-date based; real deep-time support will use numeric-year adapters.
export const timelineDeepTimePlaceholderFixture: TimelineData = {
  pointEvents: [
    {
      id: 'deep-point-1',
      title: 'Chicxulub impact (placeholder date)',
      date: '0001-01-01T00:00:00',
      description: 'Placeholder until deep-time numeric model lands.',
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-01T00:00:00',
    },
  ],
  eras: [],
};
