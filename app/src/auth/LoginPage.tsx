import { AuthPageLayout } from './AuthPageLayout';
import { CustomLoginForm } from './components/CustomLoginForm';

export default function Login() {
  return (
    <AuthPageLayout>
      <CustomLoginForm />
    </AuthPageLayout>
  );
}
