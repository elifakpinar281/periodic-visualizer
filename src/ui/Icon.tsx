const paths = {
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  close: 'M6 6l12 12M18 6L6 18',
  table: 'M4 4v16h16V8h-4v4H8V4zM4 8h4M4 12h16M4 16h16M8 12v8M12 12v8M16 12v8',
  sound: 'M4 10v4h4l5 4V6l-5 4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11',
  mute: 'M4 10v4h4l5 4V6l-5 4zM17 10l4 4M21 10l-4 4',
  mail: 'M3.5 6h17v12h-17zM3.5 7l8.500 6.500L20.500 7',
  profile: 'M4 4h16v16H4zM8 10.500v6M8 7.500v.1M12 16.500v-6M12 13a2.500 2.500 0 015 0v3.500',
  code: 'M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5M13.500 5l-3 14',
  cup: 'M5 9h11v6a4 4 0 01-4 4H9a4 4 0 01-4-4zM16 10.500h1.500a2.500 2.500 0 010 5H16M8.500 3.500v2M12.500 3.500v2',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}