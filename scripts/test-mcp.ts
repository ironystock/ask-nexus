import { Client } from '@modelcontextprotocol/sdk/client'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp'

const profiles = [
  { name: 'how', url: process.env.NEXUS_MCP_URL_HOW!, token: process.env.NEXUS_MCP_TOKEN_HOW! },
  { name: 'howto', url: process.env.NEXUS_MCP_URL_HOWTO!, token: process.env.NEXUS_MCP_TOKEN_HOWTO! },
  { name: 'to', url: process.env.NEXUS_MCP_URL_TO!, token: process.env.NEXUS_MCP_TOKEN_TO! },
]

async function testProfile(profile: typeof profiles[0]) {
  console.log(`\n=== Testing ${profile.name.toUpperCase()} ===`)
  console.log('URL:', profile.url)

  try {
    const client = new Client({
      name: `test-${profile.name}`,
      version: '1.0.0',
    })

    const transport = new StreamableHTTPClientTransport(new URL(profile.url), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${profile.token}`,
        },
      },
    })

    await client.connect(transport)
    const tools = await client.listTools()

    console.log(`Tools (${tools.tools.length}):`)
    for (const tool of tools.tools) {
      console.log(`  - ${tool.name}: ${tool.description}`)
    }

    await client.close()
  } catch (error) {
    console.error('Error:', error)
  }
}

async function main() {
  for (const profile of profiles) {
    await testProfile(profile)
  }
}

main()
