import { Head, useForm } from '@inertiajs/react';

export default function Login() {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
    password: '',
  });

  const submit = (e) => {
    e.preventDefault();
    post('/login');
  };

  return (
    <>
      <Head title="Login" />

      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f3f4f6'
      }}>
        <form
          onSubmit={submit}
          style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '8px',
            width: '100%',
            maxWidth: '400px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
          }}
        >
          <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            Iniciar Sesión
          </h2>

          {/* Email */}
          <div style={{ marginBottom: '1rem' }}>
            <label>Email</label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => setData('email', e.target.value)}
              style={{ width: '100%', padding: '0.5rem' }}
              required
            />
            {errors.email && (
              <div style={{ color: 'red', fontSize: '0.875rem' }}>
                {errors.email}
              </div>
            )}
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1rem' }}>
            <label>Password</label>
            <input
              type="password"
              value={data.password}
              onChange={(e) => setData('password', e.target.value)}
              style={{ width: '100%', padding: '0.5rem' }}
              required
            />
            {errors.password && (
              <div style={{ color: 'red', fontSize: '0.875rem' }}>
                {errors.password}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={processing}
            style={{
              width: '100%',
              padding: '0.75rem',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            {processing ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </div>
    </>
  );
}