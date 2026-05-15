import { useForm } from "@inertiajs/react";

export default function Login() {

const {data,setData,post,errors} = useForm({
    dni:'',
    password:''
});

function submit(e){
    e.preventDefault();
    post('/login');
}

return(

<div className="min-h-screen flex items-center justify-center">

    <form onSubmit={submit} className="w-80 space-y-4">

    <h1 className="text-2xl font-bold text-center">Login</h1>

    <input
    type="text"
    placeholder="DNI"
    value={data.dni}
    onChange={e=>setData('dni',e.target.value)}
    className="w-full border p-2"
    />

    {errors.dni && <div className="text-red-500">{errors.dni}</div>}

    <input
    type="password"
    placeholder="Contraseña"
    value={data.password}
    onChange={e=>setData('password',e.target.value)}
    className="w-full border p-2"
    />

    {errors.password && <div className="text-red-500">{errors.password}</div>}

    <button className="w-full bg-blue-600 text-white p-2 rounded">
    Ingresar
    </button>

    </form>

</div>

)
}