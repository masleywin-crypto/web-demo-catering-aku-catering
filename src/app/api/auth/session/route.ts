import { apiSuccess } from "@/lib/api-response";
import {
  getAdminSessionFromRequest,
  getCurrentAuthModeLabel,
  isUsingDefaultDemoCredentials,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getAdminSessionFromRequest(request);
  return apiSuccess(
    {
      authenticated: Boolean(user),
      user,
      authMode: getCurrentAuthModeLabel(),
      usingDefaultDemoCreds: isUsingDefaultDemoCredentials(),
    },
    "Status sesi diperiksa"
  );
}
