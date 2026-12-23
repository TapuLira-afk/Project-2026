import { TestBed } from '@angular/core/testing';

import { ChartConfigService } from './chart-config-service';
import { CSS_VARIABLE_API } from '../../shared/tokens/tokens';
import { TASK_STATUSES } from '../../shared/constants/constants';

describe('ChartConfigService (Integration)', () => {
  let service: ChartConfigService;
  let mockCssApi: {
    getColorFromCSS: ReturnType<typeof vi.fn>;
    generateRandomColors: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockCssApi = {
      getColorFromCSS: vi.fn(),
      generateRandomColors: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ChartConfigService,
        { provide: CSS_VARIABLE_API, useValue: mockCssApi },
      ],
    });

    service = TestBed.inject(ChartConfigService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBarChartData', () => {
    it('should return bar chart data with default label "Tasks"', () => {
      const data = [1, 2, 3];
      mockCssApi.getColorFromCSS
        .mockReturnValueOnce('#111111')
        .mockReturnValueOnce('#222222')
        .mockReturnValueOnce('#333333');

      const chartData = service.getBarChartData(data);

      expect(chartData.labels).toEqual(['Por hacer', 'En progreso', 'Hecho']);
      expect(chartData.datasets).toHaveLength(1);
      expect(chartData.datasets[0].label).toBe('Tasks');
      expect(chartData.datasets[0].data).toEqual(data);
      expect(chartData.datasets[0].backgroundColor).toEqual(['#111111', '#222222', '#333333']);
      expect(chartData.datasets[0].borderWidth).toBe(0);
      expect(mockCssApi.getColorFromCSS).toHaveBeenCalledTimes(3);
      expect(mockCssApi.getColorFromCSS).toHaveBeenNthCalledWith(1, '--col-color-to-do');
      expect(mockCssApi.getColorFromCSS).toHaveBeenNthCalledWith(2, '--col-color-in-progress');
      expect(mockCssApi.getColorFromCSS).toHaveBeenNthCalledWith(3, '--col-color-done');
    });

    it('should use custom label when provided', () => {
      const data = [3, 4, 5];
      const customLabel = 'Custom Label';
      mockCssApi.getColorFromCSS.mockReturnValue('#123456');

      const chartData = service.getBarChartData(data, customLabel);

      expect(chartData.datasets[0].label).toBe(customLabel);
    });
  });

  describe('getBarChartOptions', () => {
    it('should return bar chart options with primary color from CSS', () => {
      mockCssApi.getColorFromCSS.mockReturnValue('#abcdef');
      const title = 'Test Chart';

      const options = service.getBarChartOptions(title);

      expect(options.responsive).toBe(true);
      expect(options.maintainAspectRatio).toBe(false);
      expect(options.plugins?.legend?.labels?.boxWidth).toBe(0);
      expect(options.plugins?.legend?.labels?.boxHeight).toBe(0);
      expect(options.plugins?.legend?.labels?.padding).toBe(0);
      expect(options.plugins?.legend?.labels?.color).toBe('#abcdef');
      expect(options.plugins?.title?.display).toBe(true);
      expect(options.plugins?.title?.text).toBe(title);
      expect(options.plugins?.title?.color).toBe('#abcdef');
      expect(options.locale).toBe('es-ES');

      // Acceso a escalas con as any para evitar errores de tipos union
      const xScale = (options.scales as any)['x'];
      const yScale = (options.scales as any)['y'];

      expect(xScale.ticks.color).toBe('#abcdef');
      expect(xScale.border.color).toBe('#abcdef');
      expect(xScale.border.width).toBe(1);
      expect(xScale.grid.display).toBe(false);
      expect(xScale.grid.offset).toBe(false);

      expect(yScale.beginAtZero).toBe(true);
      expect(yScale.ticks.stepSize).toBe(1);
      expect(yScale.ticks.color).toBe('#abcdef');
      expect(yScale.border.color).toBe('#abcdef');
      expect(yScale.border.width).toBe(1);

      expect(mockCssApi.getColorFromCSS).toHaveBeenCalledWith('--color-primary');
      expect(mockCssApi.getColorFromCSS).toHaveBeenCalledTimes(1);
    });

    it('should return a callback that returns empty string for non-integers', () => {
      mockCssApi.getColorFromCSS.mockReturnValue('#000000');
      const options = service.getBarChartOptions('Title');
      const yScale = (options.scales as any)['y'];
      const callback = yScale.ticks.callback as Function;

      expect(callback(1)).toBe(1);
      expect(callback(2.5)).toBe('');
      expect(callback(0)).toBe(0);
    });
  });

  describe('getDoughnutChartData', () => {
    it('should return doughnut data with provided colors', () => {
      const labels = ['A', 'B', 'C'];
      const data = [10, 20, 30];
      const colors = ['#ff0000', '#00ff00', '#0000ff'];

      const chartData = service.getDoughnutChartData(labels, data, colors);

      expect(chartData.labels).toEqual(labels);
      expect(chartData.datasets).toHaveLength(1);
      expect(chartData.datasets[0].data).toEqual(data);
      expect(chartData.datasets[0].backgroundColor).toEqual(colors);
      expect(chartData.datasets[0].borderWidth).toBe(0);
      expect(mockCssApi.generateRandomColors).not.toHaveBeenCalled();
    });

    it('should generate random colors when colors are not provided', () => {
      const labels = ['A', 'B', 'C'];
      const data = [5, 10, 15];
      const randomColors = ['#111111', '#222222', '#333333'];
      mockCssApi.generateRandomColors.mockReturnValue(randomColors);

      const chartData = service.getDoughnutChartData(labels, data);

      expect(chartData.labels).toEqual(labels);
      expect(chartData.datasets[0].backgroundColor).toEqual(randomColors);
      expect(mockCssApi.generateRandomColors).toHaveBeenCalledWith(labels.length);
      expect(mockCssApi.generateRandomColors).toHaveBeenCalledTimes(1);
    });
  });

  describe('getDoughnutChartOptions', () => {
    it('should return doughnut chart options with primary color and correct settings', () => {
      mockCssApi.getColorFromCSS.mockReturnValue('#123456');
      const title = 'Doughnut Title';

      const options = service.getDoughnutChartOptions(title);

      expect(options.responsive).toBe(true);
      expect(options.maintainAspectRatio).toBe(false);
      expect(options.plugins?.legend?.position).toBe('right');
      expect(options.plugins?.legend?.labels?.boxWidth).toBe(12);
      expect(options.plugins?.legend?.labels?.padding).toBe(10);
      expect(options.plugins?.legend?.labels?.color).toBe('#123456');
      expect(options.plugins?.title?.display).toBe(true);
      expect(options.plugins?.title?.text).toBe(title);
      expect(options.plugins?.title?.color).toBe('#123456');
      expect(options.cutout).toBe('60%');
      expect(mockCssApi.getColorFromCSS).toHaveBeenCalledWith('--color-primary');
      expect(mockCssApi.getColorFromCSS).toHaveBeenCalledTimes(1);
    });
  });
});