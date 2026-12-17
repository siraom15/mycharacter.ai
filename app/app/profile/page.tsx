import { Separator } from "@/components/ui/separator";
import AccountForm from "./account-form";

export default function Account() {
  return (
    <div className="p-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Profile</h2>
        <p className="text-sm text-muted-foreground">This is how others will see you on the site.</p>
      </div>
      <Separator className="my-4" />
      <AccountForm />
    </div>
  );
}
