"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (<div className="w sec"><h1>Something went wrong</h1><p className="mu">Please try again.</p><button className="btn" onClick={reset}>Try again</button></div>);
}
