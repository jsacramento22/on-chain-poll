"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useCreatePoll } from "@/lib/hooks/useCreatePoll";

const DRAFT_KEY = "create-poll-draft";

export function CreatePollForm() {
  const router = useRouter();
  const { isConnected } = useAccount();
  const { createPoll, isPending, isConfirming, isSuccess } = useCreatePoll();

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [closingDate, setClosingDate] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const { question: q, options: o, closingDate: d } = JSON.parse(saved);
        if (q) setQuestion(q);
        if (Array.isArray(o) && o.length >= 2) setOptions(o);
        if (d) setClosingDate(d);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ question, options, closingDate }));
    } catch {}
  }, [question, options, closingDate]);

  const addOption = () => {
    if (options.length < 10) setOptions([...options, ""]);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const closingTime = Math.floor(new Date(closingDate).getTime() / 1000);
    const filteredOptions = options
      .filter((o) => o.trim() !== "")
      .map((o) => o.trim());
    createPoll(question, filteredOptions, closingTime);
  };

  if (isSuccess) {
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
    router.push("/");
    return null;
  }

  const isValid =
    question.trim() &&
    options.filter((o) => o.trim()).length >= 2 &&
    closingDate &&
    new Date(closingDate).getTime() > Date.now() + 5 * 60 * 1000;

  return (
    <Card className="border-zinc-800 bg-zinc-900">
      <CardHeader>
        <CardTitle className="text-zinc-100">Create a New Poll</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="question" className="text-zinc-300">
              Question
            </Label>
            <Input
              id="question"
              placeholder="What should we decide?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-3">
            <Label className="text-zinc-300">Options</Label>
            {options.map((opt, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder={`Option ${i + 1}`}
                  value={opt}
                  onChange={(e) => updateOption(i, e.target.value)}
                  className="border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500"
                />
                {options.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => removeOption(i)}
                    className="text-zinc-400 hover:text-red-400"
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}
            {options.length < 10 && (
              <Button
                type="button"
                variant="outline"
                onClick={addOption}
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              >
                + Add Option
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="closing" className="text-zinc-300">
              Closing Time
            </Label>
            <Input
              id="closing"
              type="datetime-local"
              value={closingDate}
              onChange={(e) => setClosingDate(e.target.value)}
              className="border-zinc-700 bg-zinc-800 text-zinc-100"
            />
            <p className="text-xs text-zinc-500">Must be at least 5 minutes from now</p>
          </div>

          <Button
            type="submit"
            disabled={!isConnected || !isValid || isPending || isConfirming}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
          >
            {isPending
              ? "Confirm in wallet..."
              : isConfirming
                ? "Confirming..."
                : "Create Poll"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
