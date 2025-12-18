import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { DataCenterService } from './services/datacenter.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  private dataCenterService = inject(DataCenterService);

  constructor() {
    // 🔥 MODO API ACTIVADO - Conectando con TiDB vía backend
    this.dataCenterService.setOperationMode('api');
    console.log('✅ Modo API ACTIVADO - Conectando con TiDB Cloud');
    console.log('🌐 Backend:', 'https://few-laureen-webipss-1b5927a6.koyeb.app');
  }
}
