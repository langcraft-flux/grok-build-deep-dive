import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://langcraft-flux.github.io',
  base: '/grok-build-deep-dive',
  integrations: [
    starlight({
      title: 'Grok Build: Under the Hood',
      description: 'A 10-chapter deep dive into Grok Build architecture — by LangCraft',
      customCss: ['./src/styles/custom.css'],
      components: {
        Footer: './src/components/Footer.astro',
      },
      head: [
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://langcraft-flux.github.io/grok-build-deep-dive/og-image.jpg' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://langcraft-flux.github.io/grok-build-deep-dive/og-image.jpg' } },
      ],
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/langcraft-flux/grok-build-deep-dive' },
      ],
      sidebar: [
        {
          label: 'Introduction',
          link: '/intro',
        },
        {
          label: 'Chapters',
          items: [
            { label: '1. Architecture Overview', link: '/chapters/01-architecture-overview' },
            { label: '2. Startup & Entry Points', link: '/chapters/02-startup-entry-points' },
            { label: '3. The Runtime Loop', link: '/chapters/03-runtime-loop' },
            { label: '4. Tool System', link: '/chapters/04-tool-system' },
            { label: '5. Prompting & Context Assembly', link: '/chapters/05-prompting-context-assembly' },
            { label: '6. Memory, Sessions & State', link: '/chapters/06-memory-sessions-state' },
            { label: '7. File Access, Uploads & Trust', link: '/chapters/07-file-access-uploads-trust' },
            { label: '8. TUI, Headless Mode & ACP', link: '/chapters/08-tui-headless-acp' },
            { label: '9. Network, Auth & Managed Config', link: '/chapters/09-network-auth-managed-config' },
            { label: '10. Security Boundaries & Failure Modes', link: '/chapters/10-security-boundaries-failure-modes' },
          ],
        },
      ],
    }),
  ],
});
