<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamenColegioSeccion extends Model
{
    protected $table = 'examen_colegio_seccion';
    protected $primaryKey = 'id_examen_colegio_seccion';

    protected $fillable = [
        'id_examen_colegio',
        'seccion',
        'estado'
    ];

    public $timestamps = true;

    public function examenColegio()
    {
        return $this->belongsTo(ExamenColegio::class, 'id_examen_colegio', 'id_examen_colegio');
    }
}