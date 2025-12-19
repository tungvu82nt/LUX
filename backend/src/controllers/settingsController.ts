import { Request, Response } from 'express';
import settingsService from '../services/settingsService.js';
import logger from '../utils/logger.js';

class SettingsController {
  // Store Settings
  async getStoreSettings(req: Request, res: Response) {
    try {
      const settings = await settingsService.getStoreSettings();
      res.json({ success: true, data: settings });
    } catch (error) {
      logger.error('Error fetching store settings:', { error });
      res.status(500).json({ success: false, error: { message: 'Failed to fetch store settings' } });
    }
  }

  async updateStoreSettings(req: Request, res: Response) {
    try {
      const settings = await settingsService.saveStoreSettings(req.body);
      res.json({ success: true, data: settings, message: 'Store settings updated successfully' });
    } catch (error) {
      logger.error('Error updating store settings:', { error });
      res.status(500).json({ success: false, error: { message: 'Failed to update store settings' } });
    }
  }

  // Payment Settings
  async getPaymentSettings(req: Request, res: Response) {
    try {
      const settings = await settingsService.getPaymentSettings();
      res.json({ success: true, data: settings });
    } catch (error) {
      logger.error('Error fetching payment settings:', { error });
      res.status(500).json({ success: false, error: { message: 'Failed to fetch payment settings' } });
    }
  }

  async updatePaymentSettings(req: Request, res: Response) {
    try {
      const settings = await settingsService.savePaymentSettings(req.body);
      res.json({ success: true, data: settings, message: 'Payment settings updated successfully' });
    } catch (error) {
      logger.error('Error updating payment settings:', { error });
      res.status(500).json({ success: false, error: { message: 'Failed to update payment settings' } });
    }
  }

  // Shipping Settings
  async getShippingSettings(req: Request, res: Response) {
    try {
      const settings = await settingsService.getShippingSettings();
      res.json({ success: true, data: settings });
    } catch (error) {
      logger.error('Error fetching shipping settings:', { error });
      res.status(500).json({ success: false, error: { message: 'Failed to fetch shipping settings' } });
    }
  }

  async updateShippingSettings(req: Request, res: Response) {
    try {
      const settings = await settingsService.saveShippingSettings(req.body);
      res.json({ success: true, data: settings, message: 'Shipping settings updated successfully' });
    } catch (error) {
      logger.error('Error updating shipping settings:', { error });
      res.status(500).json({ success: false, error: { message: 'Failed to update shipping settings' } });
    }
  }
}

export default new SettingsController();
