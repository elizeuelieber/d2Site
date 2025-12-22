
export async function getEmbedConfig(
    pbiAccount: { clientId: string, clientSecret: string, tenantId: string | null },
    reportUrl: string,
    overrideReportId?: string | null,
    overrideGroupId?: string | null
) {
    try {
        // 1. Extract Workspace (Group) ID and Report ID
        let reportId = overrideReportId;
        let workspaceId = overrideGroupId;

        if (!reportId || !workspaceId) {
            const url = new URL(reportUrl);
            reportId = reportId || url.searchParams.get("reportId");
            workspaceId = workspaceId || url.searchParams.get("groupId");
        }

        if (!reportId || !workspaceId) {
            throw new Error("Invalid PowerBI configuration. Missing reportId or groupId.");
        }

        // 2. Get Access Token from Azure AD
        const tenantId = pbiAccount.tenantId || "common";
        const authUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;

        const authBody = new URLSearchParams({
            grant_type: "client_credentials",
            client_id: pbiAccount.clientId,
            client_secret: pbiAccount.clientSecret,
            scope: "https://analysis.windows.net/powerbi/api/.default",
        });

        const authResponse = await fetch(authUrl, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: authBody.toString(),
        });

        if (!authResponse.ok) {
            const errorData = await authResponse.json();
            throw new Error(`Azure Auth failed: ${JSON.stringify(errorData)}`);
        }

        const { access_token } = await authResponse.json();

        // 3. Get Embed Token for the report
        const embedTokenUrl = `https://api.powerbi.com/v1.0/myorg/groups/${workspaceId}/reports/${reportId}/GenerateToken`;

        const embedTokenResponse = await fetch(embedTokenUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${access_token}`,
            },
            body: JSON.stringify({ accessLevel: "View" }),
        });

        if (!embedTokenResponse.ok) {
            const errorData = await embedTokenResponse.json();
            throw new Error(`PowerBI Embed Token failed: ${JSON.stringify(errorData)}`);
        }

        const { token } = await embedTokenResponse.json();

        return {
            accessToken: token,
            embedUrl: `https://app.powerbi.com/reportEmbed?reportId=${reportId}&groupId=${workspaceId}`,
            reportId: reportId,
        };
    } catch (error: any) {
        console.error("PowerBI Error:", error);
        throw error;
    }
}
