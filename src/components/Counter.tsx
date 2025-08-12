import { useState } from "preact/hooks";
import "./Counter.css";

export default function Counter({
  children,
  count: initialCount = 0,
}: {
  children?: any;
  count?: number;
}) {
  const [count, setCount] = useState(initialCount);

  const add = () => setCount((i) => i + 1);
  const subtract = () => setCount((i) => i - 1);

  return (
    <div class="counter-container max-w-md mx-auto p-6 bg-white rounded-xl shadow-lg">
      <div class="mb-6 text-center">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">Counter Example</h2>
        <p class="text-gray-600">
          Preact component with Shoelace UI and Tailwind CSS
        </p>
      </div>

      <div class="flex items-center justify-center gap-4 mb-6">
        <sl-button variant="default" size="medium" onclick={subtract}>
          <sl-icon name="dash" slot="prefix"></sl-icon>
          -1
        </sl-button>

        <span class="text-3xl font-bold text-gray-800 min-w-[60px] text-center">
          {count}
        </span>

        <sl-button variant="primary" size="medium" onclick={add}>
          <sl-icon name="plus" slot="prefix"></sl-icon>
          +1
        </sl-button>
      </div>

      <div class="space-y-4">
        <sl-button variant="success" class="w-full" onclick={() => setCount(0)}>
          <sl-icon name="arrow-clockwise" slot="prefix"></sl-icon>
          Reset
        </sl-button>

        <div class="text-center">
          <sl-badge
            variant={count > 10 ? "warning" : count < 0 ? "danger" : "neutral"}
          >
            {count > 10 ? "High!" : count < 0 ? "Negative" : "Normal"}
          </sl-badge>
        </div>
      </div>

      {children && <div class="mt-6 p-4 bg-gray-50 rounded-lg">{children}</div>}
    </div>
  );
}
