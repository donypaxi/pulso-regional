<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Competencia extends Model
{
    protected $table = 'competencias';
    protected $primaryKey = 'id_competencia';

    protected $fillable = [
        'id_area',
        'nombre_competencia',
    ];

    public function capacidades()
    {
        return $this->hasMany(Capacidad::class, 'id_competencia');
    }
}