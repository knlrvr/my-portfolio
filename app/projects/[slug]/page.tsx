import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"

import PageTop from "@/app/components/page-top"
import Section from "@/app/components/section"
import FrameImage from "@/app/components/frame-image"
import ProjectLinks from "@/app/components/project-links"
import { Reveal } from "@/app/components/effects/reveal"
import { BlogLink } from "@/app/components/blog/blog-link"
import { InlineCode } from "@/app/components/blog/inline-code"
import { SecondaryText } from "@/app/components/blog/secondary"
import { projects, getProject } from "@/app/lib/projects"

/** Markdown links and `code` reuse the blog's inline styles. */
const components = {
  a: BlogLink,
  code: InlineCode,
  BlogLink,
  InlineCode,
  SecondaryText,
}

type Params = Promise<{ slug: string }>

export const generateStaticParams = async () => {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return

  return {
    title: `Kane Lariviere | ${project.title}`,
    description: project.description,
  }
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const [cover, ...gallery] = project.images ?? []
  const hasLinks = Boolean(project.href || project.repo)

  return (
    <main>
      <PageTop
        title={project.title}
        description={project.description}
        back={true}
        backHref="/projects"
      />

      {cover && (
        <Reveal delay={0.24}>
          <FrameImage image={cover} priority />
        </Reveal>
      )}

      <Section index="001" label="overview.">
        <Reveal delay={0.16}>
          <div className="blog [&_strong]:font-semibold [&_strong]:text-neutral-900 dark:[&_strong]:text-neutral-100 flex max-w-md flex-col gap-4 text-[13px] text-neutral-700 dark:text-neutral-300">
            <MDXRemote
              source={project.content.join("\n\n")}
              components={components}
              options={{ blockJS: false }}
            />
          </div>
        </Reveal>
      </Section>

      {hasLinks && (
        <Section index="002" label="view." dense>
          <Reveal delay={0.16}>
            <ProjectLinks project={project} />
          </Reveal>
        </Section>
      )}

      {gallery.length > 0 && (
        <div className="flex flex-col gap-2">
          {gallery.map((image) => (
            <Reveal key={image.src} delay={0.08}>
              <FrameImage image={image} />
            </Reveal>
          ))}
        </div>
      )}
    </main>
  )
}
