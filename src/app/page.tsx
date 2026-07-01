import { DiscoveryApp } from '@/components/DiscoveryApp';

// A server component shell. All interactivity lives in <DiscoveryApp/>, the
// single client boundary, so this page stays a static prerenderable wrapper.
export default function Page() {
  return <DiscoveryApp />;
}
