import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

type StageStatus = 'in-progress' | 'planned';

interface Stage {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: StageStatus;
}

const STATUS_LABEL: Record<StageStatus, string> = {
  'in-progress': $localize`:@@stage.status.inProgress:Em andamento`,
  planned: $localize`:@@stage.status.planned:Planejado`,
};

@Component({
  selector: 'app-under-construction',
  templateUrl: './under-construction.html',
  styleUrl: './under-construction.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnderConstruction {
  protected readonly repositoryUrl = 'https://github.com/Brendhon/rumo';
  protected readonly statusLabel = STATUS_LABEL;
  protected readonly stages: readonly Stage[] = [
    {
      id: 'foundation',
      title: $localize`:@@stage.foundation.title:Fundação`,
      description: $localize`:@@stage.foundation.description:Infraestrutura, deploy automático e processo de desenvolvimento.`,
      status: 'in-progress',
    },
    {
      id: 'first-collection',
      title: $localize`:@@stage.firstCollection.title:Primeira coleta`,
      description: $localize`:@@stage.firstCollection.description:Vagas de uma fonte pública, sem duplicadas, listadas aqui.`,
      status: 'planned',
    },
    {
      id: 'ai-evaluation',
      title: $localize`:@@stage.aiEvaluation.title:Avaliação com IA`,
      description: $localize`:@@stage.aiEvaluation.description:Nota e lacunas de cada vaga, citando o trecho do seu perfil.`,
      status: 'planned',
    },
  ];

  constructor() {
    inject(Meta).updateTag({
      name: 'description',
      content: $localize`:@@underConstruction.metaDescription:Rumo é um radar de vagas: compara cada vaga com o seu perfil e avisa quando aparece uma boa. Projeto de estudo em construção.`,
    });
  }
}
