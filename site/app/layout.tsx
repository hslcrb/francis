import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'francis · 이름으로 웹에 도착하다',description:'개인 별칭, 도메인 교정, 로컬 우선의 브라우징. Apache-2.0.',icons:{icon:'/icon.svg'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}
