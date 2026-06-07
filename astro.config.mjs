import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://langcraft-flux.github.io',
  base: '/openclaw-deep-dive',
  integrations: [
    starlight({
      title: 'LangCraft Deep Dives',
      description: 'Source-backed deep dives into interesting agent systems — by LangCraft',
      customCss: ['./src/styles/custom.css'],
      components: {
        Footer: './src/components/Footer.astro',
      },
      head: [
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://langcraft-flux.github.io/openclaw-deep-dive/og-image.jpg' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://langcraft-flux.github.io/openclaw-deep-dive/og-image.jpg' } },
      ],
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/langcraft-flux/openclaw-deep-dive' },
      ],
      sidebar: [
        {
          label: 'Home',
          link: '/',
        },
        {
          label: 'OpenClaw - Under the Hood',
          items: [
            { label: 'Overview', link: '/openclaw' },
            { label: 'Introduction', link: '/intro' },
            { label: '1. Gateway Architecture', link: '/chapters/01-gateway-architecture' },
            { label: '2. Workspace Structure', link: '/chapters/02-workspace-structure' },
            { label: '3. The Agent Loop', link: '/chapters/03-agent-loop' },
            { label: '4. Session Management', link: '/chapters/04-session-management' },
            { label: '5. Channel & Account Model', link: '/chapters/05-channel-account-model' },
            { label: '6. Multi-Agent Routing', link: '/chapters/06-multi-agent-routing' },
            { label: '7. Memory System', link: '/chapters/07-memory-system' },
            { label: '8. Skills & Tools', link: '/chapters/08-skills-and-tools' },
            { label: '9. Automation', link: '/chapters/09-automation' },
            { label: '10. Security & Permissions', link: '/chapters/10-security-permissions' },
          ],
        },
        {
          label: 'Last30Days Skill - Deep Dive',
          items: [
            { label: 'Overview', link: '/last30days' },
            { label: 'Introduction', link: '/last30days/intro' },
            { label: '1. Product Thesis & Surface Area', link: '/last30days/chapters/01-product-thesis-and-surface-area' },
            { label: '2. SKILL.md as Control Plane', link: '/last30days/chapters/02-skill-contract-and-control-plane' },
            { label: '3. CLI Entry Point & Runtime', link: '/last30days/chapters/03-cli-entry-point-and-runtime' },
            { label: '4. Query Planning & Topic Resolution', link: '/last30days/chapters/04-query-planning-and-topic-resolution' },
            { label: '5. Source Adapters & Auth Model', link: '/last30days/chapters/05-source-adapters-and-auth-model' },
            { label: '6. Ranking, Clustering & Fusion', link: '/last30days/chapters/06-ranking-clustering-and-fusion' },
            { label: '7. Rendering & Shareable HTML', link: '/last30days/chapters/07-rendering-and-shareable-html' },
            { label: '8. Watchlists, Storage & Briefings', link: '/last30days/chapters/08-watchlists-storage-and-briefings' },
            { label: '9. Testing & Release Discipline', link: '/last30days/chapters/09-testing-and-release-discipline' },
            { label: '10. Why the Design Works', link: '/last30days/chapters/10-why-the-design-works' },
          ],
        },
      ],
    }),
  ],
});
