import { Redirect } from 'expo-router';

// T01 placeholder; T04 replaces this with the onboarding/tabs redirect.
// Until then, land on the component gallery.
export default function Index() {
  return <Redirect href="/dev-components" />;
}
