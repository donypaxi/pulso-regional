<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NivelLogro extends Model
{
    protected $table = 'niveles_logro';
    protected $primaryKey = 'id_nivel_logro';

    protected $fillable = [
        'nombre_nivel',
        'porcentaje_min',
        'porcentaje_max',
        'orden',
        'estado',
    ];

    public $timestamps = true;
}