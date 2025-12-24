"use client";

import { useEffect, useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { vote } from "@/lib/actions/votes";

interface VoteControlsProps {
  materialId: string;
  initialUpvotes: number;
  initialDownvotes: number;
  initialUserVote?: 1 | -1 | null;
}

export default function VoteControls({ 
  materialId,
  initialUpvotes, 
  initialDownvotes,
  initialUserVote = null,
}: VoteControlsProps) {
  const [userVote, setUserVote] = useState<1 | -1 | null>(initialUserVote);
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    setUserVote(initialUserVote);
  }, [initialUserVote]);

  useEffect(() => {
    setUpvotes(initialUpvotes);
    setDownvotes(initialDownvotes);
  }, [initialUpvotes, initialDownvotes]);

  const handleVote = async (value: 1 | -1) => {
    if (isVoting) return;

    // Optimistic update
    const prevUserVote = userVote;
    const prevUpvotes = upvotes;
    const prevDownvotes = downvotes;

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

    // Call backend
    setIsVoting(true);
    const result = await vote(materialId, value);
    setIsVoting(false);

    if (!result.success) {
      // Revert on error
      setUserVote(prevUserVote);
      setUpvotes(prevUpvotes);
      setDownvotes(prevDownvotes);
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
            <span className={`vote-icon ${userVote === 1 ? "vote-icon-active" : ""}`}>
              <ThumbsUp className="h-5 w-5" />
            </span>
            <span className="text-base">{upvotes}</span>
          </button>
          <button
            onClick={() => handleVote(-1)}
            className={`vote-button ${userVote === -1 ? 'vote-down-active' : 'vote-down'}`}
          >
            <span className={`vote-icon ${userVote === -1 ? "vote-icon-active" : ""}`}>
              <ThumbsDown className="h-5 w-5" />
            </span>
            <span className="text-base">{downvotes}</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

