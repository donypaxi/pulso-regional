<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Capacidad extends Model
{
    protected $table = 'capacidades';
    protected $primaryKey = 'id_capacidad';

    protected $fillable = [
        'id_competencia',
        'nombre_capacidad',
    ];

    public function competencia()
    {
        return $this->belongsTo(Competencia::class, 'id_competencia');
    }
}