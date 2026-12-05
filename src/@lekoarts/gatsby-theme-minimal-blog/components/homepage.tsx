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
    title: `Cosmology paper`,
    date: `2026-07`,
  },
  {
    href: `mailto:jinyoungkim927@gmail.com?subject=Paper%20reading%20group`,
    title: `NY paper reading group`,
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
          <p>I'm a quantitative researcher at Two Sigma. Previously:</p>
          <ul>
            <li>Stanford math</li>
            <li>Employee #14 at Eric Schmidt's stealth startup</li>
            <li>
              AI research at the <a href="https://cs.stanford.edu/~ermon/website/">Ermon group</a> and{` `}
              <a href="https://stanfordmlgroup.github.io/">Stanford ML/Ng group</a>
            </li>
            <li>D.E. Shaw energy trading desk</li>
            <li>
              <a href="https://publishing.hardiegrant.com/en-us/books/the-anti-racism-kit-by-jinyoung-kim/9781761211171">
                Anti-Racism Kit
              </a>
            </li>
          </ul>
        </Disclosure>
        <p sx={{ mt: `18px`, mb: 0 }}>
          I believe{` `}
          <a href="https://ctext.org/zhuangzi/man-in-the-world-associated-with/ens#n2746">
            what is useless is becoming useful and what is useful is becoming useless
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
        <SubscribeButton label="Subscribe" />
      </section>
    </Layout>
  )
}

export default Homepage

export const Head: HeadFC = () => <Seo />
