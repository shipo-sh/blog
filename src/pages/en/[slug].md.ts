/** Each article as Markdown, at its own address plus .md: for an agent, or a copy. */
import type { APIRoute } from 'astro';
import { markdownOf, postsIn, slugOf } from '@/lib/posts';
export const getStaticPaths = async () => (await postsIn('en')).map((post) => ({ params: { slug: slugOf(post) }, props: { post } }));
export const GET: APIRoute = ({ props }) => new Response(markdownOf(props.post));
