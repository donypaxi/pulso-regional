<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamenColegio extends Model
{
    protected $table = 'examen_colegio';
    protected $primaryKey = 'id_examen_colegio';

    protected $fillable = [
        'id_examen',
        'id_school',
        'id_user',
        'estado',
        'fecha_inicio',
        'fecha_envio'
    ];

    public $timestamps = true;

    public function examen()
    {
        return $this->belongsTo(Examen::class, 'id_examen', 'id_examen');
    }

    public function secciones()
    {
        return $this->hasMany(ExamenColegioSeccion::class, 'id_examen_colegio', 'id_examen_colegio');
    }

}