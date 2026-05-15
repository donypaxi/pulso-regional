<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EstadoExamen extends Model
{
    protected $table = 'examen_estado';
    protected $primaryKey = 'id_examen_estado';
    public $timestamps = false;
}