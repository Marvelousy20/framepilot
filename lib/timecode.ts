export const FRAME_RATE = 30;

export function framesToMs(frames: number, fps = FRAME_RATE) {
  if (!Number.isInteger(frames) || frames < 0) {
    throw new Error("Frame count must be a non-negative integer.");
  }
  return Math.round((frames * 1000) / fps);
}

export function msToFrames(ms: number, fps = FRAME_RATE) {
  if (!Number.isInteger(ms) || ms < 0) {
    throw new Error("Milliseconds must be a non-negative integer.");
  }
  return Math.round((ms * fps) / 1000);
}

export function formatTimecode(ms: number, fps = FRAME_RATE) {
  const total = msToFrames(ms, fps);
  const frames = total % fps;
  const wholeSeconds = Math.floor(total / fps);
  const seconds = wholeSeconds % 60;
  const minutes = Math.floor(wholeSeconds / 60) % 60;
  const hours = Math.floor(wholeSeconds / 3600);
  const pad = (value: number) => String(value).padStart(2, "0");
  if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
  return `${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export function parseTimecode(value: string, fps = FRAME_RATE) {
  const parts = value.trim().split(":");
  if (parts.length !== 3 && parts.length !== 4) return null;
  if (parts.some((part) => !/^\d{1,2}$/.test(part))) return null;
  const numbers = parts.map((part) => Number(part));
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  let frames = 0;
  if (numbers.length === 3) {
    [minutes, seconds, frames] = numbers;
  } else {
    [hours, minutes, seconds, frames] = numbers;
  }
  if (
    hours === undefined ||
    minutes === undefined ||
    seconds === undefined ||
    frames === undefined ||
    minutes > 59 ||
    seconds > 59 ||
    frames >= fps
  ) {
    return null;
  }
  const totalFrames = ((hours * 60 + minutes) * 60 + seconds) * fps + frames;
  return framesToMs(totalFrames, fps);
}

export function durationMs(inMs: number, outMs: number) {
  if (!Number.isInteger(inMs) || !Number.isInteger(outMs) || inMs < 0 || outMs <= inMs) {
    throw new Error("A shot needs an in point before its out point.");
  }
  return outMs - inMs;
}

export function formatRecordedAt(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!match) return iso;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[Number(match[2]) - 1];
  if (!month) return iso;
  return `${Number(match[3])} ${month} ${match[1]}, ${match[4]}:${match[5]} UTC`;
}

export function labelAction(action: string) {
  const text = action.replaceAll(".", " ").replaceAll("-", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
