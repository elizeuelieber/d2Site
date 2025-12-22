"use client"

import { useState, useEffect } from "react"
import { models } from 'powerbi-client'

export default function PowerBIReport({
    accessToken,
    embedUrl,
    reportId
}: {
    accessToken: string,
    embedUrl: string,
    reportId: string
}) {
    const [component, setComponent] = useState<any>(null)

    useEffect(() => {
        // Dynamically import to ensure it only happens on client
        const loadPBI = async () => {
            const { PowerBIEmbed } = await import('powerbi-client-react')
            setComponent(
                <PowerBIEmbed
                    embedConfig={{
                        type: 'report',
                        id: reportId,
                        embedUrl: embedUrl,
                        accessToken: accessToken,
                        tokenType: models.TokenType.Embed,
                        settings: {
                            panes: {
                                filters: {
                                    expanded: false,
                                    visible: false
                                }
                            }
                        }
                    }}
                    cssClassName={"w-full h-full border-0"}
                    getEmbeddedComponent={(embeddedReport) => {
                        // @ts-ignore
                        window.report = embeddedReport;
                    }}
                />
            )
        }
        loadPBI()
    }, [accessToken, embedUrl, reportId])

    if (!component) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-50 animate-pulse text-gray-400">
                Loading PowerBI Dashboard...
            </div>
        )
    }

    return (
        <div className="w-full h-full overflow-hidden relative">
            <div className="absolute inset-x-0 -top-[36px] bottom-0">
                {component}
            </div>
        </div>
    )
}
