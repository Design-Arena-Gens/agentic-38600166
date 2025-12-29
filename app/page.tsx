"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ItineraryPlan } from "@/lib/itinerary";

type RequestPayload = {
  city: string;
  hours: number;
  budget: number;
  groupSize: number;
  vibe: "chill" | "energetic" | "curious" | "mixed";
};

const vibes: RequestPayload["vibe"][] = ["mixed", "chill", "energetic", "curious"];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);

const formatHours = (value: number) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 1 });

export default function HomePage() {
  const [inputs, setInputs] = useState<RequestPayload>({
    city: "",
    hours: 2,
    budget: 20,
    groupSize: 1,
    vibe: "mixed"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<ItineraryPlan | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs)
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Something went wrong.");
      }

      const payload = (await response.json()) as ItineraryPlan;
      setPlan(payload);
    } catch (err) {
      setPlan(null);
      setError(err instanceof Error ? err.message : "Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const callout = useMemo(() => {
    if (!plan) {
      return "Drop your city, time, and budget. We'll stitch a low-key plan that locals actually do.";
    }

    return plan.narrative;
  }, [plan]);

  return (
    <main className="app-shell">
      <section className="hero">
        <h1>LocalGem</h1>
        <p className="lead">{callout}</p>
      </section>

      <form className="planner" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="city">City</label>
          <input
            id="city"
            name="city"
            placeholder="e.g. Brooklyn, Portland, Austin"
            value={inputs.city}
            onChange={(event) =>
              setInputs((prev) => ({ ...prev, city: event.target.value }))
            }
            autoComplete="off"
          />
        </div>

        <div className="form-grid">
          <div className="form-row">
            <label htmlFor="hours">Hours Free</label>
            <input
              id="hours"
              type="number"
              min={0.5}
              max={8}
              step={0.5}
              value={inputs.hours}
              onChange={(event) =>
                setInputs((prev) => ({
                  ...prev,
                  hours: Number.parseFloat(event.target.value) || prev.hours
                }))
              }
            />
          </div>

          <div className="form-row">
            <label htmlFor="budget">Budget ($)</label>
            <input
              id="budget"
              type="number"
              min={0}
              max={200}
              step={1}
              value={inputs.budget}
              onChange={(event) =>
                setInputs((prev) => ({
                  ...prev,
                  budget: Number.parseFloat(event.target.value) || prev.budget
                }))
              }
            />
          </div>

          <div className="form-row">
            <label htmlFor="group-size">Group Size</label>
            <input
              id="group-size"
              type="number"
              min={1}
              max={6}
              step={1}
              value={inputs.groupSize}
              onChange={(event) =>
                setInputs((prev) => ({
                  ...prev,
                  groupSize: Number.parseInt(event.target.value, 10) || prev.groupSize
                }))
              }
            />
          </div>
        </div>

        <div className="form-row">
          <label className="radio-label">Vibe Match</label>
          <div className="radio-group">
            {vibes.map((vibeOption) => (
              <label key={vibeOption} className="radio-chip">
                <input
                  type="radio"
                  name="vibe"
                  value={vibeOption}
                  checked={inputs.vibe === vibeOption}
                  onChange={() =>
                    setInputs((prev) => ({ ...prev, vibe: vibeOption }))
                  }
                />
                <span>{vibeOption}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Plotting ..." : "Generate itinerary"}
        </button>
      </form>

      <section className="results">
        {error && <p className="error">{error}</p>}
        {!loading && plan && (
          <article className="plan-card">
            <header>
              <h2>
                {plan.city} · {formatHours(plan.totalDuration)} hrs ·{" "}
                {formatCurrency(plan.totalCost)}
              </h2>
              <p>
                Cushion left: {formatHours(plan.remainingTime)} hrs ·{" "}
                {formatCurrency(plan.remainingBudget)}
              </p>
            </header>

            <ol className="plan-list">
              {plan.experiences.map((experience, idx) => (
                <li key={`${experience.name}-${idx}`}>
                  <div className="badge">{idx + 1}</div>
                  <div>
                    <h3>{experience.name}</h3>
                    <p className="neighborhood">{experience.neighborhood}</p>
                    <p>{experience.description}</p>
                    <ul className="meta">
                      <li>
                        {formatHours(experience.allocatedDuration)} hrs ·{" "}
                        {formatCurrency(experience.allocatedBudget)}
                      </li>
                      <li>{experience.categories.join(" · ")}</li>
                      <li>Vibe: {experience.vibe}</li>
                    </ul>
                    {experience.tips && (
                      <ul className="tips">
                        {experience.tips.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <footer>
              <h4>Micro-moves</h4>
              <ul className="guidance">
                {plan.guidance.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </footer>
          </article>
        )}
      </section>
    </main>
  );
}
