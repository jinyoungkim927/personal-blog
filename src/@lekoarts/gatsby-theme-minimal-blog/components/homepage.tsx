/** @jsx jsx */
import * as React from "react"
import { jsx } from "theme-ui"
import { HeadFC, graphql, useStaticQuery } from "gatsby"
import Layout from "@lekoarts/gatsby-theme-minimal-blog/src/components/layout"
import Seo from "@lekoarts/gatsby-theme-minimal-blog/src/components/seo"
import SubscribeButton from "../../../components/SubscribeButton"
import WritingList, { WritingItem } from "../../../components/WritingList"
import AnimatedUseless from "../../../components/AnimatedUseless"
import Disclosure from "../../../components/Disclosure"

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2
    sx={{
      fontSize: `13px`,
      fontWeight: 400,
      letterSpacing: `0.14em`,
      textTransform: `uppercase`,
      color: `secondary`,
      m: 0,
      mb: `10px`,
    }}
  >
    {children}
  </h2>
)

const projects: WritingItem[] = [
  {
    href: `https://arxiv.org/abs/2607.28918`,
    title: `A cosmology paper using sequential hypothesis tests to measure how fast our universe is accelerating`,
    date: `2026-07`,
  },
  {
    href: `mailto:jinyoungkim927@gmail.com?subject=Paper%20reading%20group`,
    title: `NY paper reading group. Come read with some of my talented, vibrant friends.`,
    date: `since 2026-02`,
  },
]

const Homepage = () => {
  const data = useStaticQuery(graphql`
    query {
      allPost(sort: { date: DESC }) {
        nodes {
          slug
          title
          date(formatString: "YYYY-MM")
        }
      }
    }
  `)

  const posts: WritingItem[] = data.allPost.nodes

  return (
    <Layout>
      <section className="prose" sx={{ mt: [`48px`, `80px`] }}>
        <img
          src="/jin.jpg"
          alt="Jin Kim"
          width={148}
          height={148}
          sx={{
            width: `148px`,
            height: `148px`,
            objectFit: `cover`,
            borderRadius: `3px`,
            outline: `1px solid rgba(128, 124, 116, 0.18)`,
            outlineOffset: `-1px`,
            display: `block`,
          }}
        />
        <Disclosure id="about" summary="Hi! I'm Jin." sx={{ mt: `32px` }}>
          <p>I'm a quantitative researcher at Two Sigma. Previously, I:</p>
          <ul>
            <li>
              studied maths at Stanford, advised by Professor{` `}
              <a href="https://candes.su.domains/">Emmanuel Candès</a>
            </li>
            <li>
              was personally hired by Eric Schmidt to do ML research at{` `}
              <a href="https://www.forbes.com/sites/sarahemerson/2024/01/23/eric-schmidts-secret-white-stork-project-aims-to-build-ai-combat-drones/">
                his stealth drone startup
              </a>
            </li>
            <li>
              researched AI at the <a href="https://cs.stanford.edu/~ermon/website/">Ermon group</a>
              {` `}and <a href="https://stanfordmlgroup.github.io">Stanford ML group</a> under Andrew Ng
            </li>
            <li>interned on D.E. Shaw's energy trading desk</li>
            <li>
              wrote{` `}
              <a href="https://creative.gov.au/news-events/news/announcing-shortlists-2025-prime-ministers-literary-awards">
                a nationally award winning book on anti-racism
              </a>
            </li>
          </ul>
        </Disclosure>
        <p sx={{ mt: `18px`, mb: 0 }}>
          I believe we are{` `}
          <a href="https://ctext.org/zhuangzi/man-in-the-world-associated-with/ens#n2746">
            amidst a time when what is useless is becoming useful and what is useful is becoming
            useless
          </a>
          .{` `}
          <em>
            To being more <AnimatedUseless text="useless" inline />.
          </em>
        </p>
      </section>

      <section sx={{ mt: `64px` }}>
        <Label>Recent projects</Label>
        <WritingList items={projects} />
      </section>

      <section sx={{ mt: `48px` }}>
        <Label>Writing</Label>
        <WritingList items={posts} />
      </section>

      <section id="subscribe" sx={{ mt: `56px` }}>
        <SubscribeButton label="Get new essays by email" />
      </section>
    </Layout>
  )
}

export default Homepage

export const Head: HeadFC = () => <Seo />
