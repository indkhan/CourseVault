"use client";

import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface VoteControlsProps {
  initialUpvotes: number;
  initialDownvotes: number;
}

export default function VoteControls({ initialUpvotes, initialDownvotes }: VoteControlsProps) {
  const [userVote, setUserVote] = useState<1 | -1 | null>(null);
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);

  const handleVote = (value: 1 | -1) => {
    if (userVote === value) {
      // Remove vote
      setUserVote(null);
      if (value === 1) setUpvotes((prev) => prev - 1);
      else setDownvotes((prev) => prev - 1);
    } else {
      // Add or change vote
      if (userVote === 1) setUpvotes((prev) => prev - 1);
      if (userVote === -1) setDownvotes((prev) => prev - 1);
      
      setUserVote(value);
      if (value === 1) setUpvotes((prev) => prev + 1);
      else setDownvotes((prev) => prev + 1);
    }
  };

  return (
    <Card className="border-border">
      <CardContent className="p-4">
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => handleVote(1)}
            className={`vote-button ${userVote === 1 ? 'vote-up-active' : 'vote-up'}`}
          >
            <ThumbsUp className="h-5 w-5" />
            <span className="text-base">{upvotes}</span>
          </button>
          <button
            onClick={() => handleVote(-1)}
            className={`vote-button ${userVote === -1 ? 'vote-down-active' : 'vote-down'}`}
          >
            <ThumbsDown className="h-5 w-5" />
            <span className="text-base">{downvotes}</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

