import "@testing-library/jest-dom";

// Mock ResizeObserver globally to prevent Recharts/ResponsiveContainer from crashing JSDOM
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.ResizeObserver = ResizeObserver;
