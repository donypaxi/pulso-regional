<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Area;
use App\Models\Nivel;
use App\Models\Grado;
use App\Models\Etapa;
use App\Models\Year;
use App\Models\EstadoExamen;

class Examen extends Model
{
    protected $table = 'examens';
    protected $primaryKey = 'id_examen';
    public $timestamps = false;

    protected $fillable = [
        'id_area',
        'id_nivel',
        'id_grado',
        'id_etapa',
        'id_year',
        'id_examen_estado',
        'cantidad_preguntas',
    ];

    public function area()
    {
        return $this->belongsTo(Area::class, 'id_area', 'id_area');
    }

    public function nivel()
    {
        return $this->belongsTo(Nivel::class, 'id_nivel', 'id_nivel');
    }

    public function grado()
    {
        return $this->belongsTo(Grado::class, 'id_grado', 'id_grado');
    }

    public function etapa()
    {
        return $this->belongsTo(Etapa::class, 'id_etapa', 'id_etapa');
    }

    public function year()
    {
        return $this->belongsTo(Year::class, 'id_year', 'id_year');
    }

    public function estadoExamen()
    {
        return $this->belongsTo(EstadoExamen::class, 'id_examen_estado', 'id_examen_estado');
    }
}