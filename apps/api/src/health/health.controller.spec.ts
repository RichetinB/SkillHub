import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(() => {
    controller = new HealthController();
  });

  describe('check', () => {
    it('should return the service health status', () => {
      expect(controller.check()).toEqual({
        status: 'ok',
        service: 'api',
      });
    });
  });
});
