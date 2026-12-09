import HomeFilmstrip from "@/components/HomeFilmstrip";
import { resolveAllCovers } from "@/lib/media";

export default function HomePage() {
  return <HomeFilmstrip covers={resolveAllCovers()} />;
}
