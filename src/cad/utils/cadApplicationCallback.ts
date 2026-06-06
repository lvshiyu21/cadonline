/**
 * CAD Application Callback 实现
 * 在 WASM 环境中实现 mxApplicationCallback 接口
 * 
 * 💡 使用纤程（Fiber）方式实现 yield/resume，支持 getPoint 和 getString
 * 
 * Yield/Resume 机制采用纤程式实现，类似于 Qt 的 QEventLoop：
 * - Yield：创建事件循环标志，使用同步等待（在 Asyncify 模式下不会真正阻塞主线程）
 * - Resume：设置标志位，使 yield() 的等待循环退出
 * 
 * ✅ 需要启用 Emscripten Asyncify（编译时添加 -s ASYNCIFY）
 * 
 * 使用方法：
 * ```typescript
 * import { CADApplicationCallback } from '@cad/utils/cadApplicationCallback';
 * 
 * const callback = new CADApplicationCallback(Module);
 * // 回调已自动注册到 mxApplication.instance()
 * 
 * // 处理用户输入
 * callback.handleUserPoint({ x: 100, y: 200 });
 * callback.handleUserString("test");
 * 
 * // 清理时
 * callback.destroy();
 * ```
 */

import type { CADModule, SwigDirector_mxApplicationCallback } from '@cad/types/cad';

/**
 * 事件循环管理器，用于实现基于 Promise 的异步 yield/resume 机制
 * 
 * 采用 Promise 方式实现异步等待：
 * - yield(): 返回一个 Promise，等待 resume() 被调用时 resolve
 * - resume(): 解析最顶层等待的 Promise
 * 
 * 这种方式不会阻塞 JavaScript 主线程，适合在 web 环境中使用
 */
class EventLoopManager {
  private pendingResolvers: Array<() => void> = [];
  private nextId = 0;

  /**
   * Yield - 返回一个 Promise，等待 resume
   * 
   * 使用 Promise 实现异步等待，不会阻塞 JavaScript 主线程
   * 在 Asyncify 模式下，C++ 代码会在这里暂停，直到 resume() 被调用
   */
  async yield(): Promise<void> {
    return new Promise<void>((resolve) => {
      const id = this.nextId++;
      this.pendingResolvers.push(resolve);
      console.log('[CAD Callback] Yield (Promise) - waiting for resume', id);
    });
  }

  /**
   * Resume - 恢复最顶层等待的 Promise
   */
  resume(): boolean {
    if (this.pendingResolvers.length === 0) {
      return false;
    }

    const resolver = this.pendingResolvers.shift()!;
    console.log('[CAD Callback] Resume (Promise) called, pending:', this.pendingResolvers.length);
    resolver();
    return true;
  }

  /**
   * 检查是否有等待中的 Promise
   */
  hasPending(): boolean {
    return this.pendingResolvers.length > 0;
  }

  /**
   * 清理所有等待中的 Promise
   */
  clear(): void {
    const count = this.pendingResolvers.length;
    for (const resolver of this.pendingResolvers) {
      resolver();
    }
    this.pendingResolvers = [];
    if (count > 0) {
      console.log(`[CAD Callback] Cleared ${count} pending yield(s)`);
    }
  }
}

/**
 * CAD Application Callback 实现类
 */
export class CADApplicationCallback {
  private Module: CADModule;
  private callbackInstance: SwigDirector_mxApplicationCallback | null = null;
  private eventLoopManager = new EventLoopManager();
  private currentInputType: 'point' | 'string' | 'none' = 'none';

  constructor(module: CADModule) {
    this.Module = module;
    this.createCallback();
  }

  /**
   * 创建回调实例
   */
  private createCallback() {
    // 使用 implement 方法创建实现
    // implement 是 Emscripten 运行时方法，未在 d.ts 中声明
    type AppCallbackFactory = typeof this.Module.mxApplicationCallback & {
      implement: (impl: object) => SwigDirector_mxApplicationCallback;
    };
    this.callbackInstance = (this.Module.mxApplicationCallback as AppCallbackFactory).implement({
      showMessage: (message: string) => {
        this.onShowMessage(message);
      },
      setCommandPrompt: (prompt: string) => {
        this.onSetCommandPrompt(prompt);
      },
      resetPrompt: () => {
        this.onResetPrompt();
      },
      resume: () => {
        return this.onResume();
      },
      yeild: () => {
        return this.onYeild();
      },
    });

    // 注册到 mxApplication
    const app = this.Module.mxApplication.instance();
    if (app && this.callbackInstance) {
      app.setCallback(this.callbackInstance);
    }
  }

  /**
   * 显示消息
   */
  protected onShowMessage(message: string): void {
    console.log('[CAD]', message);
  }

  /**
   * 设置命令提示
   * 根据提示内容判断当前需要的输入类型
   */
  protected onSetCommandPrompt(prompt: string): void {
    console.log('[CAD Prompt]', prompt);
    
    // 根据提示判断输入类型
    const promptLower = prompt.toLowerCase();
    if (promptLower.includes('点') || promptLower.includes('point') || 
        promptLower.includes('指定') || promptLower.includes('选择')) {
      this.currentInputType = 'point';
    } else if (promptLower.includes('字符串') || promptLower.includes('string') ||
               promptLower.includes('输入') || promptLower.includes('enter')) {
      this.currentInputType = 'string';
    } else {
      // 尝试从当前命令获取输入类型
      this.updateInputTypeFromCommand();
    }
  }

  /**
   * 从当前命令获取输入类型
   */
  private updateInputTypeFromCommand(): void {
    try {
      const commandFactory = this.Module.mxCommandFactory.instance();
      if (!commandFactory) return;

      const currentCommand = commandFactory.currentCommand();
      if (!currentCommand) {
        this.currentInputType = 'none';
        return;
      }

      const inputType = currentCommand.inputType();
      if (inputType) {
        const inputTypeValue = inputType.value;
        // InputType: None=0, InputPoint=1, InputNumber=2, InputAngle=3, InputDistance=4, InputString=5
        if (inputTypeValue === 1) {
          this.currentInputType = 'point';
        } else if (inputTypeValue === 5) {
          this.currentInputType = 'string';
        } else {
          this.currentInputType = 'none';
        }
      }
    } catch (error) {
      console.warn('[CAD Callback] Failed to update input type:', error);
    }
  }

  /**
   * 重置提示
   */
  protected onResetPrompt(): void {
    console.log('[CAD] Prompt reset');
    this.currentInputType = 'none';
  }

  /**
   * Resume - 恢复执行
   */
  protected onResume(): boolean {
    return this.eventLoopManager.resume();
  }

  /**
   * Yield - 暂停执行（基于 Promise + Asyncify）
   * 
   * 在 Asyncify 模式下，即使函数签名是同步的（返回 boolean），
   * 如果返回 Promise，Asyncify 也会等待 Promise 完成。
   * 这样 C++ 代码才能真正阻塞等待 resume()。
   * 
   * 返回类型可以是 boolean 或 Promise<boolean>，Asyncify 会自动处理
   */
  protected onYeild(): boolean | Promise<boolean> {
    // 更新输入类型
    this.updateInputTypeFromCommand();
    
    // 返回 Promise，让 Asyncify 等待它完成
    // 当 resume() 被调用时，Promise 会 resolve，C++ 代码继续执行
    return this.eventLoopManager.yield().then(() => {
      console.log('[CAD Callback] Yield Promise resolved, continuing C++ execution');
      return true;
    }).catch(err => {
      console.error('[CAD Callback] Yield error:', err);
      return false;
    });
  }

  /**
   * 获取回调实例（用于注册到 mxApplication）
   */
  getCallbackInstance(): SwigDirector_mxApplicationCallback | null {
    return this.callbackInstance;
  }

  /**
   * 获取事件循环管理器（用于外部控制 yield/resume）
   */
  getEventLoopManager(): EventLoopManager {
    return this.eventLoopManager;
  }

  /**
   * 获取当前输入类型
   */
  getCurrentInputType(): 'point' | 'string' | 'none' {
    return this.currentInputType;
  }

  /**
   * 处理用户输入的点
   * @param point 世界坐标系中的点 { x, y }
   */
  handleUserPoint(point: { x: number; y: number }): boolean {
    if (!this.Module) {
      console.warn('[CAD Callback] Module not available');
      return false;
    }

    try {
      const commandFactory = this.Module.mxCommandFactory.instance();
      if (!commandFactory) {
        console.warn('[CAD Callback] CommandFactory not available');
        return false;
      }

      const mxPoint = new this.Module.mxPoint(point.x, point.y);
      const success = commandFactory.putPoint(mxPoint);
      
      if (success) {
        console.log('[CAD Callback] Point accepted:', point);
        // 恢复执行
        this.eventLoopManager.resume();
        return true;
      } else {
        console.warn('[CAD Callback] Point rejected:', point);
        return false;
      }
    } catch (error) {
      console.error('[CAD Callback] Error handling point:', error);
      return false;
    }
  }

  /**
   * 处理用户输入的字符串
   * @param str 输入的字符串
   */
  handleUserString(str: string): boolean {
    if (!this.Module) {
      console.warn('[CAD Callback] Module not available');
      return false;
    }

    try {
      const commandFactory = this.Module.mxCommandFactory.instance();
      if (!commandFactory) {
        console.warn('[CAD Callback] CommandFactory not available');
        return false;
      }

      commandFactory.putString(str);
      console.log('[CAD Callback] String accepted:', str);
      // 恢复执行
      this.eventLoopManager.resume();
      return true;
    } catch (error) {
      console.error('[CAD Callback] Error handling string:', error);
      return false;
    }
  }

  /**
   * 清理资源
   */
  destroy(): void {
    this.eventLoopManager.clear();
    if (this.callbackInstance) {
      // 取消注册
      const app = this.Module.mxApplication.instance();
      if (app) {
        app.setCallback(null);
      }
      // 注意：SwigDirector 的清理可能需要调用 delete 方法
      // 具体取决于 SWIG 生成的代码
      this.callbackInstance = null;
    }
  }
}
