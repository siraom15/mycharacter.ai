import { Loading } from "@/components/ui/loading";

/** Shown at once when a link is followed, until the page itself arrives. */
export default function PageLoading() {
  return <Loading type="form-page" />;
}
