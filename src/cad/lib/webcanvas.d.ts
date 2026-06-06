// TypeScript bindings for emscripten-generated code.  Automatically generated at compile time.
declare namespace RuntimeExports {
    let HEAPU8: any;
    let HEAP8: any;
    namespace FS {
        export let root: any;
        export let mounts: any[];
        export let devices: {};
        export let streams: any[];
        export let nextInode: number;
        export let nameTable: any;
        export let currentPath: string;
        export let initialized: boolean;
        export let ignorePermissions: boolean;
        export let filesystems: any;
        export let syncFSRequests: number;
        export let readFiles: {};
        export { ErrnoError };
        export { FSStream };
        export { FSNode };
        export function lookupPath(path: any, opts?: {}): {
            path: string;
            node?: undefined;
        } | {
            path: string;
            node: any;
        };
        export function getPath(node: any): any;
        export function hashName(parentid: any, name: any): number;
        export function hashAddNode(node: any): void;
        export function hashRemoveNode(node: any): void;
        export function lookupNode(parent: any, name: any): any;
        export function createNode(parent: any, name: any, mode: any, rdev: any): any;
        export function destroyNode(node: any): void;
        export function isRoot(node: any): boolean;
        export function isMountpoint(node: any): boolean;
        export function isFile(mode: any): boolean;
        export function isDir(mode: any): boolean;
        export function isLink(mode: any): boolean;
        export function isChrdev(mode: any): boolean;
        export function isBlkdev(mode: any): boolean;
        export function isFIFO(mode: any): boolean;
        export function isSocket(mode: any): boolean;
        export function flagsToPermissionString(flag: any): string;
        export function nodePermissions(node: any, perms: any): 0 | 2;
        export function mayLookup(dir: any): any;
        export function mayCreate(dir: any, name: any): any;
        export function mayDelete(dir: any, name: any, isdir: any): any;
        export function mayOpen(node: any, flags: any): any;
        export function checkOpExists(op: any, err: any): any;
        export let MAX_OPEN_FDS: number;
        export function nextfd(): number;
        export function getStreamChecked(fd: any): any;
        export function getStream(fd: any): any;
        export function createStream(stream: any, fd?: number): any;
        export function closeStream(fd: any): void;
        export function dupStream(origStream: any, fd?: number): any;
        export function doSetAttr(stream: any, node: any, attr: any): void;
        export namespace chrdev_stream_ops {
            function open(stream: any): void;
            function llseek(): never;
        }
        export function major(dev: any): number;
        export function minor(dev: any): number;
        export function makedev(ma: any, mi: any): number;
        export function registerDevice(dev: any, ops: any): void;
        export function getDevice(dev: any): any;
        export function getMounts(mount: any): any[];
        export function syncfs(populate: any, callback: any): void;
        export function mount(type: any, opts: any, mountpoint: any): any;
        export function unmount(mountpoint: any): void;
        export function lookup(parent: any, name: any): any;
        export function mknod(path: any, mode: any, dev: any): any;
        export function statfs(path: any): any;
        export function statfsStream(stream: any): any;
        export function statfsNode(node: any): {
            bsize: number;
            frsize: number;
            blocks: number;
            bfree: number;
            bavail: number;
            files: any;
            ffree: number;
            fsid: number;
            flags: number;
            namelen: number;
        };
        export function create(path: any, mode?: number): any;
        export function mkdir(path: any, mode?: number): any;
        export function mkdirTree(path: any, mode: any): void;
        export function mkdev(path: any, mode: any, dev: any): any;
        export function symlink(oldpath: any, newpath: any): any;
        export function rename(old_path: any, new_path: any): void;
        export function rmdir(path: any): void;
        export function readdir(path: any): any;
        export function unlink(path: any): void;
        export function readlink(path: any): any;
        export function stat(path: any, dontFollow: any): any;
        export function fstat(fd: any): any;
        export function lstat(path: any): any;
        export function doChmod(stream: any, node: any, mode: any, dontFollow: any): void;
        export function chmod(path: any, mode: any, dontFollow: any): void;
        export function lchmod(path: any, mode: any): void;
        export function fchmod(fd: any, mode: any): void;
        export function doChown(stream: any, node: any, dontFollow: any): void;
        export function chown(path: any, uid: any, gid: any, dontFollow: any): void;
        export function lchown(path: any, uid: any, gid: any): void;
        export function fchown(fd: any, uid: any, gid: any): void;
        export function doTruncate(stream: any, node: any, len: any): void;
        export function truncate(path: any, len: any): void;
        export function ftruncate(fd: any, len: any): void;
        export function utime(path: any, atime: any, mtime: any): void;
        export function open(path: any, flags: any, mode?: number): any;
        export function close(stream: any): void;
        export function isClosed(stream: any): boolean;
        export function llseek(stream: any, offset: any, whence: any): any;
        export function read(stream: any, buffer: any, offset: any, length: any, position: any): any;
        export function write(stream: any, buffer: any, offset: any, length: any, position: any, canOwn: any): any;
        export function mmap(stream: any, length: any, position: any, prot: any, flags: any): any;
        export function msync(stream: any, buffer: any, offset: any, length: any, mmapFlags: any): any;
        export function ioctl(stream: any, cmd: any, arg: any): any;
        export function readFile(path: any, opts?: {}): Uint8Array<any>;
        export function writeFile(path: any, data: any, opts?: {}): void;
        export function cwd(): any;
        export function chdir(path: any): void;
        export function createDefaultDirectories(): void;
        export function createDefaultDevices(): void;
        export function createSpecialDirectories(): void;
        export function createStandardStreams(input: any, output: any, error: any): void;
        export function staticInit(): void;
        export function init(input: any, output: any, error: any): void;
        export function quit(): void;
        export function findObject(path: any, dontResolveLastLink: any): any;
        export function analyzePath(path: any, dontResolveLastLink: any): {
            isRoot: boolean;
            exists: boolean;
            error: number;
            name: any;
            path: any;
            object: any;
            parentExists: boolean;
            parentPath: any;
            parentObject: any;
        };
        export function createPath(parent: any, path: any, canRead: any, canWrite: any): any;
        export function createFile(parent: any, name: any, properties: any, canRead: any, canWrite: any): any;
        export function createDataFile(parent: any, name: any, data: any, canRead: any, canWrite: any, canOwn: any): void;
        export function createDevice(parent: any, name: any, input: any, output: any): any;
        export function forceLoadFile(obj: any): boolean;
        export function createLazyFile(parent: any, name: any, url: any, canRead: any, canWrite: any): any;
    }
}
declare class ErrnoError {
    constructor(errno: any);
    name: string;
    errno: any;
}
declare class FSStream {
    shared: {};
    set object(val: any);
    get object(): any;
    node: any;
    get isRead(): boolean;
    get isWrite(): boolean;
    get isAppend(): number;
    set flags(val: any);
    get flags(): any;
    set position(val: any);
    get position(): any;
}
declare class FSNode {
    constructor(parent: any, name: any, mode: any, rdev: any);
    node_ops: {};
    stream_ops: {};
    readMode: number;
    writeMode: number;
    mounted: any;
    parent: any;
    mount: any;
    id: number;
    name: any;
    mode: any;
    rdev: any;
    atime: number;
    mtime: number;
    ctime: number;
    set read(val: boolean);
    get read(): boolean;
    set write(val: boolean);
    get write(): boolean;
    get isFolder(): any;
    get isDevice(): any;
}
interface WasmModule {
  _malloc(_0: BigInt): BigInt;
  _free(_0: BigInt): void;
  _mx_canvas_text_ime_commit(_0: BigInt): void;
  _mx_canvas_text_ime_key(_0: number, _1: number, _2: number, _3: number, _4: number, _5: BigInt): void;
}

type EmbindString = ArrayBuffer|Uint8Array|Uint8ClampedArray|Int8Array|string;
export interface ClassHandle {
  isAliasOf(other: ClassHandle): boolean;
  delete(): void;
  deleteLater(): this;
  isDeleted(): boolean;
  // @ts-ignore - If targeting lower than ESNext, this symbol might not exist.
  [Symbol.dispose](): void;
  clone(): this;
}
export interface mxVariant extends ClassHandle {
  setInt(val: number): void;
  setDouble(val: number): void;
  toString(): string;
  toChar(): number;
  toDouble(): number;
  toInt(): number;
  toLongLong(): number;
  toBool(): boolean;
  isValid(): boolean;
  clear(): void;
  canConvert(targetTypeId: number): boolean;
  canToBigType(targtTypeid: number): boolean;
  isNull(): boolean;
  userType(): number;
  cmp(v: mxVariant): boolean;
  compare(other: mxVariant): number;
  isDetached(): boolean;
  toMap(): DVariantMap;
  toList(): DVariantList;
  toStringList(): StringList;
  toSize(): mxSize;
  toColor(): mxColor;
  toObject(): mxIObject | null;
  toPoint(): mxPoint;
  type(): Type;
}

export interface VectorString extends ClassHandle {
  push_back(_0: EmbindString): void;
  size(): number;
  set(_0: number, _1: EmbindString): boolean;
  get(_0: number): string;
  resize(_0: number, _1: EmbindString): void;
}

export interface DVariantMap extends ClassHandle {
  size(): number;
  set(_0: EmbindString, _1: mxVariant): void;
  keys(): VectorString;
  get(_0: EmbindString): mxVariant;
}

export interface DVariantList extends ClassHandle {
  add(_0: mxVariant): void;
  size(): number;
  get(_0: number): mxVariant | undefined;
  set(_0: number, _1: mxVariant): boolean;
}

export interface mxFlag extends ClassHandle {
}

export interface IncompatibleFlag extends ClassHandle {
}

export interface StringList extends ClassHandle {
  sort(): void;
  removeDuplicates(): number;
  join(sep: EmbindString): string;
  filter(str: EmbindString): StringList;
  contains(str: EmbindString): boolean;
  /**
   * * \brief: 获取字符串值ֵ;
   * 	* $getter
   */
  toString(): string;
  indexOf(str: EmbindString, from: number): number;
  indexOf(str: EmbindString): number;
  lastIndexOf(str: EmbindString, from: number): number;
  lastIndexOf(str: EmbindString): number;
  size(): number;
  isEmpty(): boolean;
  at(i: number): string;
  append(str: EmbindString): void;
  clear(): void;
  prepend(str: EmbindString): void;
  insert(i: number, str: EmbindString): void;
  removeAt(i: number): void;
  takeAt(i: number): string;
  sort(cs: CaseSensitivity): void;
  filter(str: EmbindString, cs: CaseSensitivity): StringList;
  contains(str: EmbindString, cs: CaseSensitivity): boolean;
}

export interface mxSize extends ClassHandle {
  width: number;
  height: number;
  /**
   * * \brief  是否无效，与empty是同一个概念;
   * 	* $getter
   * 	*
   */
  isNull(): boolean;
  /**
   * * \brief  是否无效，与empty是同一个概念;
   * 	* $getter
   * 	*
   */
  isEmpty(): boolean;
  /**
   * * \brief  是否有效，与empty一个概念;
   * 	* $getter
   * 	*
   */
  isValid(): boolean;
  transpose(): void;
  transposed(): mxSize;
  expandedTo(arg2: mxSize): mxSize;
  boundedTo(arg2: mxSize): mxSize;
  scale(w: number, h: number, mode: AspectRatioMode): void;
  scale(s: mxSize, mode: AspectRatioMode): void;
  scaled(w: number, h: number, mode: AspectRatioMode): mxSize;
  scaled(s: mxSize, mode: AspectRatioMode): mxSize;
}

export interface mxSizeF extends ClassHandle {
  isNull(): boolean;
  isEmpty(): boolean;
  isValid(): boolean;
  width(): number;
  height(): number;
  setWidth(w: number): void;
  setHeight(h: number): void;
  transpose(): void;
  transposed(): mxSizeF;
  expandedTo(arg2: mxSizeF): mxSizeF;
  boundedTo(arg2: mxSizeF): mxSizeF;
  rwidth(): number;
  rheight(): number;
  toSize(): mxSize;
  scale(w: number, h: number, mode: AspectRatioMode): void;
  scale(s: mxSizeF, mode: AspectRatioMode): void;
  scaled(w: number, h: number, mode: AspectRatioMode): mxSizeF;
  scaled(s: mxSizeF, mode: AspectRatioMode): mxSizeF;
}

export interface mxColor extends ClassHandle {
  alpha: number;
  colormethod: ColorMethod;
  saturation(): number;
  hsvSaturation(): number;
  isTrueColor(): boolean;
  name(): string;
  black(): number;
  /**
   * * \brief  获取颜色green值;
   * 	* $getter
   * 	*
   */
  green(): number;
  /**
   * * \brief  获取颜色red值;
   * 	* $getter
   * 	*
   */
  red(): number;
  /**
   * * \brief  获取颜色blue值;
   * 	* $getter
   * 	*
   */
  blue(): number;
  redF(): number;
  hsvHue(): number;
  toHsv(): mxColor;
  toHsl(): mxColor;
  setRedF(red: number): void;
  greenF(): number;
  setGreenF(green: number): void;
  alphaF(): number;
  setAlphaF(alpha: number): void;
  blueF(): number;
  setRgbF(r: number, g: number, b: number, a: number): void;
  setBlueF(blue: number): void;
  rgb(): number;
  rgba(): number;
  setCmyk(c: number, m: number, y: number, k: number, a: number): void;
  setRgb(r: number, g: number, b: number, a: number): void;
  setRgb1(rgb: number): void;
  setRgba(rgba: number): void;
  toCmyk(): mxColor;
  toRgb(): mxColor;
  yellow(): number;
  mix(background: mxColor): void;
  red1(rgb: number): number;
  hRgb(r: number, g: number, b: number): number;
  sgRgba(r: number, g: number, b: number, a: number): number;
  gray(r: number, g: number, b: number): number;
  gray(rgb: number): number;
  hIsGray(rgb: number): boolean;
  isValid(): boolean;
  hue(): number;
}

export interface mxTransparency extends ClassHandle {
  setAlpha(alpha: number): void;
  serializeOut(): number;
  serializeIn(am: number): void;
  isByAlpha(): boolean;
  isByBlock(): boolean;
  isByLayer(): boolean;
  alpha(): number;
  setMethod(method: transparencyMethod): void;
  method(): transparencyMethod;
}

export interface ISGObjectCheck extends ClassHandle {
}

export interface mxIObject extends ClassHandle {
}

export interface mxPoint extends ClassHandle {
  x: number;
  y: number;
  /**
   * * \brief $(Valid)
   * 	 * \return
   */
  isValid(): boolean;
  flag(): number;
  setFlag(v: number): void;
  rotate(point: mxPoint, rad: number): void;
  translate(dx: number, dy: number): void;
  translate(point: mxPoint): void;
  isEqual(pt: mxPoint): boolean;
  isSane(): boolean;
  setPolar(radius: number, angle: number): void;
  rotate(rotation: number, center: mxPoint): mxPoint;
  rotate(rotation: number): mxPoint;
  move(offset_x: number, offset_y: number): void;
  dot(distance: number): mxPoint;
  dotPoint(pos: mxPoint): mxPoint;
  getNormalized(): mxPoint;
  getMagnitude2d(): number;
  getDistanceTo2D(point: mxPoint): number;
  calculatePoint(angle: number, distance: number): mxPoint;
  equalsFuzzy(pos: mxPoint, tolerance: number): boolean;
  equalsFuzzy(pos: mxPoint): boolean;
  equals(pos: mxPoint): boolean;
  getLerp(pos: mxPoint, t: number): mxPoint;
  mirror(pt1: mxPoint, pt2: mxPoint): void;
  isNull(): boolean;
  getAngle(): number;
  length(): number;
  getMagnitude(): number;
  setMagnitude(value: number): void;
  getAngleTo(v: mxPoint): number;
  getDistanceTo(v: mxPoint): number;
  scale(scale_x: number, scale_y: number, center: mxPoint): mxPoint;
  scale(scale_x: number, scale_y: number): mxPoint;
  toString(): string;
  getClosest(list: mxPoints): mxPoint;
  getClosestIndex(list: mxPoints): number;
}

export interface mxVector extends ClassHandle {
  x(): number;
  y(): number;
  z(): number;
}

export interface Core extends ClassHandle {
}

export interface UndoCommand extends mxIObject {
  setText(text: EmbindString): void;
  undo(): boolean;
  redo(): boolean;
  mergeWith(command: UndoCommand | null): boolean;
  text(): string;
  child(index: number): UndoCommand | null;
  childCount(): number;
  id(): number;
}

export interface SwigDirector_UndoCommand extends UndoCommand {
  notifyOnDestruction(): void;
}

export interface UndoStack extends mxIObject {
  /**
   * * \brief: clear 清理堆栈内容;
   * 	 *
   * 	 * \returns:void
   * 	 *
   */
  clear(): void;
  /**
   * * \brief: push 向撤销回退堆栈中添加命令,继承类的实现一般要调用基类实现;
   * 	 *
   * 	 * \param: cmd
   * 	 * \returns:void
   * 	 *
   */
  push(cmd: UndoCommand | null): void;
  canUndo(): boolean;
  /**
   * * \brief: canRedo 判断是否可以还原;
   * 	 *\\$getter
   * 	 * \returns:bool
   * 	 *
   */
  canRedo(): boolean;
  /**
   * * \brief: count 当前堆栈的数量;
   * 	 *\\$getter
   * 	 * \returns:int
   * 	 *
   */
  count(): number;
  index(): number;
  command(index: number): UndoCommand | null;
  text(idx: number): string;
  isClean(): boolean;
  cleanIndex(): number;
  undo(): boolean;
  redo(): boolean;
  beginMacro(text: EmbindString, triger_undo: boolean): void;
  beginMacro(text: EmbindString): void;
  endMacro(): void;
  cancelMacro(): void;
  setIndex(idx: number): void;
  /** * \brief: 设置当前堆栈的位置，与setIndex不同的是，setCurrentIndex不触发undo/redo功能; */
  setCurrentIndex(idx: number): void;
}

export interface mxImage extends ClassHandle {
  /**
   * * \brief: 从内存加载图像（支持PNG/JPEG等编码格式）
   * 	 * \param data 图像编码数据（PNG/JPEG等）
   * 	 * \param data_size 数据长度
   * 	 * \return 解码后的mxImage，失败返回空图像
   */
  save(file_name: EmbindString): boolean;
  /**
   * * \brief: 复制图像
   * 	 *
   * 	 * \return: mxImage 返回复制图像
   * 	 *
   * 	 * \author xukaiwu
   * 	 * \date 2020/02/16 3:00
   * 	 *
   */
  copy(): mxImage;
  /**
   * * \brief: 复制部分图像
   * 	 *
   * 	 * \param:x 起点x
   * 	 * \param:y 起点y，y轴向下为正向
   * 	 * \param:w 范围宽度
   * 	 * \param:h 范围高度
   * 	 * \return:mxImage 获得的图像
   * 	 * \author:Lia〇Jiabao
   * 	 * \date 2021/05/10 11:27
   * 	 *
   */
  copy(x: number, y: number, w: number, h: number): mxImage;
  /**
   * * \brief: 获取图像行字节
   * 	*$getter
   * 	 * \return: duint64 返回mxImageData->rowBytes成员
   * 	 *
   * 	 * \author xukaiwu
   * 	 * \date 2020/02/16 3:00
   * 	 *
   */
  rowBytes(): bigint;
  /**
   * * \brief: 获取图像行数据
   * 	 *
   * 	 * \param: i 第几行
   * 	 *
   * 	 * \return: uchar* 返回图像行数据大小
   * 	 *
   * 	 * \author xukaiwu
   * 	 * \date 2020/02/16 3:00
   * 	 *
   * 	 
   * 	 * \brief: 判断图像是否为空
   * 	*$getter
   * 	 * \return: bool 返回判断结果
   * 	 *
   * 	 * \author xukaiwu
   * 	 * \date 2020/02/16 3:00
   * 	 *
   */
  isNull(): boolean;
  /**
   * * \brief: 设置图像为褐色
   * 	 *
   * 	 * \author xukaiwu
   * 	 * \date 2020/02/16 3:00
   * 	 *
   */
  toGray(): void;
  toByteArray(): any;
  /**
   * * \brief: 获取或设置图片的格式;
   * 	 *
   * 	 * \author xukaiwu
   * 	 * \date 2020/02/16 3:00
   * 	 *
   */
  format(): ImageFormat;
}

export interface mxImageSource extends ClassHandle {
  width(): number;
  height(): number;
  src(): string;
}

export interface FloatList extends ClassHandle {
  push_back(_0: number): void;
  size(): number;
  set(_0: number, _1: number): boolean;
  get(_0: number): number | undefined;
  resize(_0: number): void;
}

export interface mxPoints extends ClassHandle {
  push_back(_0: mxPoint): void;
  size(): number;
  set(_0: number, _1: mxPoint): boolean;
  get(_0: number): mxPoint;
  resize(_0: number): void;
}

export interface mxCommands extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: mxCommand | null): void;
  set(_0: number, _1: mxCommand | null): boolean;
  get(_0: number): mxCommand | null;
}

export interface mxVectors extends ClassHandle {
  push_back(_0: mxVector): void;
  size(): number;
  set(_0: number, _1: mxVector): boolean;
  get(_0: number): mxVector;
  resize(_0: number): void;
}

export interface mxShapes extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: mxIShape | null): void;
  set(_0: number, _1: mxIShape | null): boolean;
  get(_0: number): mxIShape | null;
}

export interface DoubleList extends ClassHandle {
  push_back(_0: number): void;
  size(): number;
  set(_0: number, _1: number): boolean;
  get(_0: number): number | undefined;
  resize(_0: number): void;
}

export interface IntList extends ClassHandle {
  push_back(_0: number): void;
  size(): number;
  set(_0: number, _1: number): boolean;
  get(_0: number): number | undefined;
  resize(_0: number): void;
}

export interface mxRects extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: mxRect): void;
  set(_0: number, _1: mxRect): boolean;
  get(_0: number): mxRect;
}

export interface mxLayers extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: mxLayer | null): void;
  set(_0: number, _1: mxLayer | null): boolean;
  get(_0: number): mxLayer | null;
}

export interface mxLineTypes extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: mxLineType | null): void;
  set(_0: number, _1: mxLineType | null): boolean;
  get(_0: number): mxLineType | null;
}

export interface mxConstants extends ClassHandle {
}

export interface mxUtils extends ClassHandle {
}

export interface mxRect extends mxPoint {
  width: number;
  height: number;
  /**
   * * @brief 内部自动计算x/y最大值最小值
   * 	 * @param pos1 
   * 	 * @param pos2
   */
  setVector(pos1: mxPoint, pos2: mxPoint): void;
  translated(x_tran: number, y_tran: number): mxRect;
  topLeft(): mxPoint;
  bottomRight(): mxPoint;
  rotate90(): void;
  scale(scaleFactor: number, centerX: number, centerY: number): void;
  scaleXY(scaleFactorX: number, scaleFactorY: number, centerX: number, centerY: number): void;
  contains(point: mxPoint): boolean;
  contains(x: number, y: number): boolean;
  contains(rect: mxRect): boolean;
  intersects(rect: mxRect): boolean;
  intersectLine(x0: number, y0: number, x1: number, y1: number): mxPoint;
  united(rectangle: mxRect): mxRect;
  normalized(): mxRect;
  grow(delta: number): mxRect;
  growToInclude(other: mxRect): void;
  equals(rect: mxRect): boolean;
  expand(point: mxPoint): void;
  getMinimum(): mxPoint;
  getMaximum(): mxPoint;
  move(offset: mxPoint): void;
  getAread(): number;
  isOutside(other: mxRect): boolean;
  getCorners2d(): mxPoints;
  /**
   * * @brief 围绕矩形中心点旋转后获取新的外包矩形
   * 	 * @param rad 旋转弧度
   * 	 * @return 旋转后的外包矩形
   */
  getRotatedBoundingBox(rad: number, temp_center: mxPoint): mxRect;
  /**
   * * @brief 围绕矩形中心点旋转后获取新的外包矩形
   * 	 * @param rad 旋转弧度
   * 	 * @return 旋转后的外包矩形
   */
  getRotatedBoundingBox(rad: number): mxRect;
  toString(): string;
}

export interface mxPath extends mxIObject {
  moveTo(dx: number, dy: number): void;
  lineTo(dx: number, dy: number): void;
  cubicTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void;
  quadTo(x1: number, y1: number, x2: number, y2: number): void;
  close(): void;
  rect(x: number, y: number, width: number, height: number): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void;
  arcTo(oval: mxRect, startAngle: number, sweepAngle: number, forceMoveTo: boolean): void;
  arcTo(rx: number, ry: number, xAxisRotate: number, large_arc: boolean, sweep: boolean, x: number, y: number): void;
  roundRect(x: number, y: number, w: number, h: number, rx: number, ry: number): void;
  ellipse(center_x: number, center_y: number, major_radius: number, minor_radius: number): void;
  ellipseArc(cx: number, cy: number, a: number, b: number, startAngle: number, endAngle: number): void;
  circle(center: mxPoint, radius: number): void;
  addPoint(point: mxPoint): void;
  addPath(path: mxPath | null): void;
  bounds(): mxRect;
  fromSvgString(svg_data: EmbindString): void;
}

export interface mxICanvas extends mxIObject {
  createPath(): mxPath | null;
  /**
   * * \brief 设置默认宽度,小于表示关闭默认宽度;
   * 	* \param file_name
   * 	* \return
   */
  setDefaultStrokeWidth(default_width: number): void;
  /**
   * * \brief 设置统一渲染颜色，有的时候改实体的颜色不一定正确，需要统一颜色渲染;
   * 	* \param file_name
   * 	* \return
   */
  setUniformColor(uniform_color: mxColor): void;
  flushStream(): void;
  /**
   * * \brief 加载栅格文件;
   * 	 * \param file_name 
   * 	 * \return
   */
  setImage(data: mxImage | null): void;
  drawLineString(points: mxPoints): void;
  translate(dx: number, dy: number): void;
  scale(sx: number, sy: number): void;
  save(): void;
  restore(): void;
  rotate(degrees: number, x: number, y: number): void;
  drawRect(rect: mxRect): void;
  drawPoint(x: number, y: number): void;
  drawShape(points: mxPoints): void;
  clear(clean_color: number): void;
  drawSvg(rect: mxRect, svg_data: any, color: mxColor, dash_style: EmbindString): void;
  drawSvg(rect: mxRect, svg_data: any, color: mxColor): void;
  drawLine(x1: number, y1: number, x2: number, y2: number): void;
  setOpacity(opacity: number): void;
  stroke(color: mxColor, width: number): void;
  stroke(color: mxColor): void;
  fill(color: mxColor): void;
  /** 批量填充三角形，vertices 为三角形顶点列表，每 3 个点一个三角形 */
  fillTriangles(vertices: mxPoints, color: mxColor): void;
  drawPath(path: mxPath | null): void;
  destroy(): void;
  clipRect(clip_rect: mxRect): void;
  drawImage(image: mxImage, rect: mxRect): void;
  setBackgroundColor(color: mxColor): void;
  drawText(text: mxTextShape | null, font_name: EmbindString): void;
}

export interface ExportOptions extends ClassHandle {
  pagewidth: number;
  pageheight: number;
  backgroudcolor: mxColor;
  boundrect: mxRect;
  mono: boolean;
  rotationangle: number;
  usedefaultwidth: LineWeight;
  /** * @brief 导出Svg时，可以指定导出的扩展属性，主要在样本制作中会使用到; */
  xDataKeys(): StringList;
  setXDataKeys(keys: StringList): void;
}

export interface mxAbstractDatabase extends mxIObject {
  save(shapes: mxShapes): boolean;
  initNewDatabase(): void;
  saveSvg(svg_file: EmbindString, options: ExportOptions): boolean;
  savePDF(pdf_file: EmbindString, export_options: ExportOptions): boolean;
  savePng(png_file: EmbindString, export_options: ExportOptions): boolean;
  openFile(file_name: EmbindString, features: mxShapes, database: mxDwgDatabase | null): boolean;
  saveFile(save_type: DwgSaveType, file_name: EmbindString, version: DwgVersion): boolean;
}

export interface mxEvent extends mxIObject {
  isConsumed(): boolean;
  consume(): void;
  eventType(): EventType;
}

export interface mxInputEvent extends mxEvent {
  modifiers(): KeyboardModifiers;
  setModifiers(amodifiers: KeyboardModifiers): void;
}

export interface KeyManager extends ClassHandle {
  keyString(key: Key): string;
  key(key_value: EmbindString): Key;
  isVirtualKey(key_value: Key): boolean;
}

export interface mxMouseEvent extends mxInputEvent {
  isAltDown(): boolean;
  isShiftDown(): boolean;
  isControlDown(): boolean;
  /**
   * * \brief: pos              获取设备点
   * 	 *
   * 	 * \Returns: mxPoint   鼠标位置的设备点
   * 	 * \author wangqi
   * 	 * \date 2020/04/21 17:31
   * 	 * \note
   */
  pos(): mxPoint;
  /**
   * * \brief: mapPos           获得地图点
   * 	 *
   * 	 * \Returns: mxPoint   地图点（有两种情况，请看note）
   * 	 * \author wangqi
   * 	 * \date 2020/04/21 17:23
   * 	 * \note    1. 若捕捉功能开启，并且成功捕捉：mapPos()即获得捕捉点的地图点
   * 	 *          2. 其他情况：mapPos()即是鼠标位置的地图点
   * 	 *
   */
  mapPos(): mxPoint;
  x(): number;
  y(): number;
  globalX(): number;
  globalY(): number;
  globalPos(): mxPoint;
  windowPos(): mxPoint;
  screenPos(): mxPoint;
  setPos(pos: mxPoint): void;
  setMapPos(pos: mxPoint): void;
  buttons(): MouseButtons;
  button(): MouseButton;
}

export interface mxWheelEvent extends mxInputEvent {
  pixelDelta(): mxPoint;
  angleDelta(): mxPoint;
  delta(): number;
  pos(): mxPoint;
  setPos(pos: mxPoint): void;
  mapPos(): mxPoint;
  setMapPos(pos: mxPoint): void;
  buttons(): MouseButtons;
  orientation(): Orientation;
  phase(): ScrollPhase;
}

export interface mxKeyEvent extends mxInputEvent {
  key(): number;
  setKey(key: number): void;
  text(): string;
  setText(text: EmbindString): void;
  isAutoRepeat(): boolean;
  count(): number;
  nativeScanCode(): number;
  nativeVirtualKey(): number;
  nativeModifiers(): number;
  modifiers(): KeyboardModifiers;
}

export interface mxMoveEvent extends mxEvent {
  pos(): mxPoint;
  oldPos(): mxPoint;
}

export interface KeyboardModifiers extends ClassHandle {
  toInt(): number;
  testFlag(f: KeyboardModifier): boolean;
  hasFlag(f: KeyboardModifier): boolean;
}

export interface MouseButtons extends ClassHandle {
  toInt(): number;
  testFlag(f: MouseButton): boolean;
  hasFlag(f: MouseButton): boolean;
}

export interface mxEventObject extends mxIObject {
  /**
   * * \brief 自定义的事件名,目前支持的事件名都是通过常量定义了
   * 	 * \return
   */
  eventName(): string;
  setEventName(name: EmbindString): void;
  /**
   * * \brief 设置事件依赖的一些属性，每个事件都有定义一些基础的属性
   * 	 * \param key
   * 	 * \param variant
   */
  setAttribute(key: EmbindString, variant: mxVariant): void;
  attribute(key: EmbindString): mxVariant;
}

export interface mxCanvasEventObject extends mxEventObject {
  canvas(): mxICanvas | null;
}

export interface mxCommandEventObject extends mxEventObject {
  commandName(): string;
}

export interface mxInputEventObject extends mxEventObject {
  event(): mxEvent | null;
}

export interface mxIEventListener extends mxIObject {
  invoke(evt: mxEventObject | null): void;
}

export interface SwigDirector_mxIEventListener extends mxIEventListener {
  notifyOnDestruction(): void;
}

export interface mxEventSource extends mxIObject {
  clearListeners(): void;
  addListener(eventName: EmbindString, listener: mxIEventListener | null): void;
  addListener1(event_list: StringList, listener: mxIEventListener | null): void;
  fireEvent(var_arg: mxEventObject | null): void;
  removeListener(listener: mxIEventListener | null, event_name: EmbindString): void;
  removeListener(listener: mxIEventListener | null): void;
}

export interface SwigDirector_mxEventSource extends mxEventSource {
  notifyOnDestruction(): void;
}

export interface mxViewEventObject extends mxEventObject {
  cadmap(): mxCadMap | null;
}

export interface mxShapesEventObject extends mxEventObject {
  shapes(): mxShapes;
  setShapes(shapes: mxShapes): void;
  cadmap(): mxCadMap | null;
}

export interface IHandledCadObject extends mxIObject {
  objectHandle(): bigint;
  setObjectHandle(handle: bigint): void;
}

export interface mxIShape extends IHandledCadObject {
  color: mxColor;
  get linestyle(): string;
  set linestyle(value: EmbindString);
  get layername(): string;
  set layername(value: EmbindString);
  linetypescale: number;
  lineweight: LineWeight;
  /**
   * * @brief 插件扩展对象（按需从 ShapeExtensionRegistry 创建；首次访问时挂载）
   * 	 
   * 	 * @brief 立即尝试挂载扩展（否则首次调用 shapeExtension() 时也会创建）
   */
  ensureShapeExtension(): void;
  /** * @brief 销毁图形; */
  destroy(): void;
  /** * @brief 数据改变之后，设置图形为脏的; */
  setDirty(): void;
  /**
   * * @brief 获取几何类型名称
   * 	* @return 图形名称
   */
  shapeTypeName(): string;
  /**
   * * @brief 绘制图形
   * 	 * @param canvas 目标画布
   */
  paintShape(canvas: mxICanvas | null, grahpics: bigint): void;
  /**
   * * @brief 在世界坐标中绘制图形
   * 	 * @param canvas 目标画布
   */
  worlddraw(canvas: mxICanvas | null): void;
  clearGraphics(): void;
  resetRenderGeometryID(): void;
  setSelected(is_selected: boolean): void;
  /**
   * * @brief 克隆图形
   * 	 * @return 克隆的图形对象
   */
  clone(): mxIShape | null;
  /**
   * * @brief 将当前图形克隆到目标图形
   * 	 * @param shape 目标图形
   */
  cloneTo(shape: mxIShape | null): void;
  /**
   * * @brief 获取外包矩形;
   * 	 * @return 外包矩形
   */
  bounds(): mxRect;
  getActualBounds(): mxRect;
  /**
   * * @brief 设置相对外包矩形
   * 	 * @param rect 外包矩形
   */
  setBounds(rect: mxRect): void;
  defineBounds(): mxRect;
  /**
   * * @brief 检查图形是否可见
   * 	* @return 是否可见
   */
  isVisible(): boolean;
  /**
   * * @brief 设置图形可见状态
   * 	 * @param is_ok 可见状态
   */
  setVisible(is_ok: boolean): void;
  setEditable(is_ok: boolean): void;
  isEditable(): boolean;
  updateTransform(canvas: mxICanvas | null): boolean;
  setStrokeWidth(stroke_width: number): void;
  /**
   * * @brief 获取实体颜色,如果颜色随图层，返回图层的颜色;
   * 	 * @return 实体颜色
   */
  entityColor(): mxColor;
  /**
   * * @brief 获取实体宽度,如果宽度随图层，返回图层的宽度;
   * 	 * @return 实体宽度
   */
  entityWidth(): number;
  /**
   * * @brief 获取实体线型缩放比例
   * 	 * @return 实体线条类型缩放
   */
  entityLineTypeScale(): number;
  /**
   * * @brief 移动图形
   * 	 * @param pos 新位置
   */
  move(pos: mxPoint): void;
  /**
   * * @brief 缩放图形
   * 	 * @param scale_factor 缩放因子
   * 	 * @param center_point 中心点
   */
  scale(scale_factor: mxPoint, center_point: mxPoint): void;
  /**
   * * @brief 缩放图形
   * 	 * @param scale_factor 缩放因子
   * 	 * @param center_point 中心点
   */
  scale(scale_factor: mxPoint): void;
  /**
   * * @brief 旋转图形
   * 	 * @param rotate 旋转角度
   * 	 * @param pos 旋转中心点
   */
  rotate(rotate: number, pos: mxPoint): void;
  /**
   * * @brief 旋转图形
   * 	 * @param rotate 旋转角度
   * 	 * @param pos 旋转中心点
   */
  rotate(rotate: number): void;
  /**
   * * @brief 获取参考点(编辑节点时的夹点)
   * 	 * @return 夹点
   */
  getReferencePoints(): mxPoints;
  /**
   * * @brief 获取起点
   * 	 * @return 起点
   */
  getStartPoint(): mxPoint;
  /**
   * * @brief 获取中点
   * 	 * @return 中点
   */
  getMiddlePoint(): mxPoint;
  /**
   * * @brief 获取端点
   * 	 * @return 端点
   */
  getEndPoint(): mxPoint;
  /**
   * * @brief 获取中间点列表
   * 	 * @return 中间点
   */
  getMiddlePoints(): mxPoints;
  /**
   * * @brief 获取端点
   * 	 * @return 端点
   */
  getEndPoints(): mxPoints;
  /**
   * * @brief 获取中心点,对圆、圆弧、椭圆弧、弧生效;
   * 	 * @return 中心点
   */
  getCenterPoints(): mxPoints;
  /**
   * * @brief 获取最近点
   * 	 * @param point 点
   * 	 * @param range 范围
   * 	 * @param limited 是否限制
   * 	 * @return 最近的点
   */
  getClosestPointOnEntity(point: mxPoint, range: number, limited: boolean): mxPoint;
  /**
   * * @brief 获取某点在图形上的最近点
   * 	 * @param p 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 最近点
   */
  getClosestPointOnShape(p: mxPoint, limited: boolean, strictRange: number): mxPoint;
  /**
   * * @brief 获取某点在图形上的最近点
   * 	 * @param p 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 最近点
   */
  getClosestPointOnShape(p: mxPoint, limited: boolean): mxPoint;
  /**
   * * @brief 获取某点在图形上的最近点
   * 	 * @param p 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 最近点
   */
  getClosestPointOnShape(p: mxPoint): mxPoint;
  /**
   * * @brief 获取到某点的向量
   * 	 * @param p 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 向量
   */
  getVectorTo(p: mxPoint, limited: boolean, strictRange: number): mxPoint;
  /**
   * * @brief 获取到某点的向量
   * 	 * @param p 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 向量
   */
  getVectorTo(p: mxPoint, limited: boolean): mxPoint;
  /**
   * * @brief 获取到某点的向量
   * 	 * @param p 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 向量
   */
  getVectorTo(p: mxPoint): mxPoint;
  /**
   * * @brief 获取被分解的段图形
   * 	 * @param query_box 查询框
   * 	 * @param ignoreComplex 是否忽略复杂
   * 	 * @param issegment 是否为段
   * 	 * @return 段图形
   */
  getShapes(query_box: mxRect, ignoreComplex: boolean, issegment: boolean): mxShapes;
  /**
   * * @brief 获取被分解的段图形
   * 	 * @param query_box 查询框
   * 	 * @param ignoreComplex 是否忽略复杂
   * 	 * @param issegment 是否为段
   * 	 * @return 段图形
   */
  getShapes(query_box: mxRect, ignoreComplex: boolean): mxShapes;
  /**
   * * @brief 获取被分解的段图形
   * 	 * @param query_box 查询框
   * 	 * @param ignoreComplex 是否忽略复杂
   * 	 * @param issegment 是否为段
   * 	 * @return 段图形
   */
  getShapes(query_box: mxRect): mxShapes;
  /**
   * * @brief 获取分解的图形列表，如多段线，分解为多个两点线，如块，分解为多个基础几何对象;
   * 	 * @return  图形列表
   */
  getExploded(): mxShapes;
  /**
   * * @brief 移动参考点
   * 	 * @param reference_point 参考点
   * 	 * @param target_point 目标点
   * 	 * @return 是否成功
   */
  moveReferencePoint(reference_point: mxPoint, target_point: mxPoint): boolean;
  /**
   * * @brief 获取最近的段图形
   * 	 * @param pos 位置
   * 	 * @param range 范围
   * 	 * @param ignoreComplex 是否忽略复杂
   * 	 * @return 最近的段图形
   */
  getClosestShape(pos: mxPoint, range: number, ignoreComplex: boolean): mxIShape | null;
  /**
   * * @brief 获取最近的段图形
   * 	 * @param pos 位置
   * 	 * @param range 范围
   * 	 * @param ignoreComplex 是否忽略复杂
   * 	 * @return 最近的段图形
   */
  getClosestShape(pos: mxPoint, range: number): mxIShape | null;
  /**
   * * @brief 获取最近点的距离
   * 	 * @param point 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 距离
   */
  getDistanceTo(point: mxPoint, limited: boolean, range: number, strictRange: number): number;
  /**
   * * @brief 获取最近点的距离
   * 	 * @param point 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 距离
   */
  getDistanceTo(point: mxPoint, limited: boolean, range: number): number;
  /**
   * * @brief 获取最近点的距离
   * 	 * @param point 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 距离
   */
  getDistanceTo(point: mxPoint, limited: boolean): number;
  /**
   * * @brief 获取最近点的距离
   * 	 * @param point 点
   * 	 * @param limited 是否限制
   * 	 * @param strictRange 严格范围
   * 	 * @return 距离
   */
  getDistanceTo(point: mxPoint): number;
  /**
   * * @brief 获取交点
   * 	 * @param shape2 另一个图形
   * 	 * @param rect 区域
   * 	 * @param limited 是否限制
   * 	 * @param is_same 是否为同一图形
   * 	 * @return 交点
   */
  getIntersectionPoints(shape2: mxIShape | null, rect: mxRect, limited: boolean, is_same: boolean): mxPoints;
  /**
   * * @brief 获取交点
   * 	 * @param shape2 另一个图形
   * 	 * @param rect 区域
   * 	 * @param limited 是否限制
   * 	 * @param is_same 是否为同一图形
   * 	 * @return 交点
   */
  getIntersectionPoints(shape2: mxIShape | null, rect: mxRect, limited: boolean): mxPoints;
  /**
   * * @brief 检查是否为有向图形,对于有向图形，如线段，圆弧等，返回false;
   * 	* @return 是否有向
   */
  isDirected(): boolean;
  /**
   * * @brief 获取某个距离上的角度
   * 	 * @param distance 距离
   * 	 * @param from 获取方向
   * 	 * @return 角度
   */
  getAngleAt(distance: number): number;
  /**
   * * @brief 获取图形上的点
   * 	 * @return 点
   */
  getPointOnShape(): mxPoint;
  /**
   * * @brief 修剪起始点
   * 	 * @param trimPoint 修剪点
   * 	 * @param clickPoint 点击点
   * 	 * @param extend 是否扩展
   * 	 * @return 是否成功
   */
  trimStartPoint(trimPoint: mxPoint, clickPoint: mxPoint, extend: boolean): boolean;
  /**
   * * @brief 修剪起始点
   * 	 * @param trimPoint 修剪点
   * 	 * @param clickPoint 点击点
   * 	 * @param extend 是否扩展
   * 	 * @return 是否成功
   */
  trimStartPoint(trimPoint: mxPoint, clickPoint: mxPoint): boolean;
  /**
   * * @brief 修剪结束点
   * 	 * @param trimPoint 修剪点
   * 	 * @param clickPoint 点击点
   * 	 * @param extend 是否扩展
   * 	 * @return 是否成功
   */
  trimEndPoint(trimPoint: mxPoint, clickPoint: mxPoint, extend: boolean): boolean;
  /**
   * * @brief 修剪结束点
   * 	 * @param trimPoint 修剪点
   * 	 * @param clickPoint 点击点
   * 	 * @param extend 是否扩展
   * 	 * @return 是否成功
   */
  trimEndPoint(trimPoint: mxPoint, clickPoint: mxPoint): boolean;
  /**
   * * @brief 镜像图形
   * 	 * @param start_point 起始点
   * 	 * @param end_point 结束点
   */
  mirror(start_point: mxPoint, end_point: mxPoint): void;
  /**
   * * @brief 检查是否与另一个图形相交
   * 	 * @param other 另一个图形
   * 	 * @param limited 是否限制
   * 	 * @return 是否相交
   */
  intersectsWith(other: mxIShape | null, limited: boolean): boolean;
  /**
   * * @brief 检查是否与另一个图形相交
   * 	 * @param other 另一个图形
   * 	 * @param limited 是否限制
   * 	 * @return 是否相交
   */
  intersectsWith(other: mxIShape | null): boolean;
  /**
   * * @brief 检查某点是否在图形上
   * 	 * @param point 点
   * 	 * @param limited 是否限制
   * 	 * @param tolerance 容差
   * 	 * @return 是否在图形上
   */
  isOnShape(point: mxPoint, limited: boolean, tolerance: number): boolean;
  /**
   * * @brief 检查某点是否在图形上
   * 	 * @param point 点
   * 	 * @param limited 是否限制
   * 	 * @param tolerance 容差
   * 	 * @return 是否在图形上
   */
  isOnShape(point: mxPoint, limited: boolean): boolean;
  /**
   * * @brief 检查某点是否在图形上
   * 	 * @param point 点
   * 	 * @param limited 是否限制
   * 	 * @param tolerance 容差
   * 	 * @return 是否在图形上
   */
  isOnShape(point: mxPoint): boolean;
  /** * @brief 当前实体在数据库图层表中的 ID（默认 0 为 "0" 层）；内存中仅存 ID，名称由图层表解析 */
  layerId(): number;
  setLayerId(layer_table_id: number): void;
  getXData(name: EmbindString, default_value: mxVariant): mxVariant;
  getXData(name: EmbindString): mxVariant;
  setXData(name: EmbindString, variant: mxVariant): void;
  hasXData(name: EmbindString): boolean;
  getXDataMap(): DVariantMap;
  setXDataMap(value: DVariantMap): void;
  blockid(): mxIShape | null;
  setBlockid(block_id: mxIShape | null): void;
  setTransparency(value: mxTransparency): void;
  getTransparency(): mxTransparency;
  shapeId(): number;
  setShapeId(id: number): void;
  /**
   * * @brief 获取实体线条样式
   * 	 * @return 实体线条样式
   */
  entityLineStyle(): mxLineType | null;
  getLayer(): mxLayer | null;
  /**
   * * @brief 设置图形关联的图
   * 	 * @param graph 关联的图
   */
  setDatabase(database: mxDwgDatabase | null): void;
  /**
   * * @brief 获取当前图形的数据库
   * 	 * @return 当前图形的数据库
   */
  database(): mxDwgDatabase | null;
  /**
   * * @brief 获取距离末端某个距离的点
   * 	 * @param distance 距离
   * 	 * @param from 从哪获取
   * 	 * @return 点列表
   */
  getPointsWithDistanceToEnd(distance: number, from: From): mxPoints;
  /**
   * * @brief 获取某个距离上的角度
   * 	 * @param distance 距离
   * 	 * @param from 获取方向
   * 	 * @return 角度
   */
  getAngleAt(distance: number, from: From): number;
  /**
   * * @brief 获取点相对于图形的位置
   * 	 * @param point 点
   * 	 * @return 侧面
   */
  getSideOfPoint(point: mxPoint): Side;
  /**
   * * @brief 检查是否可以修剪结束点
   * 	 * @param trimPoint 修剪点
   * 	 * @param clickPoint 点击点
   * 	 * @return 是否可修剪
   */
  getTrimEnd(trimPoint: mxPoint, clickPoint: mxPoint): Ending;
  /**
   * * @brief 获取几何图形类型
   * 	 * @return 图形类型
   */
  type(): ShapeType;
}

export interface mxCurveShape extends mxIShape {
  paramAtLength(datumParam: number, length: number): number;
  evalPoint(param: number): mxPoint;
  getLength(): number;
  getDistanceFromStart(point: mxPoint): number;
  getArea(): number;
}

export interface LinetypeDash extends ClassHandle {
  clone(): LinetypeDash | null;
  x(): number;
  setX(x: number): void;
  y(): number;
  setY(y: number): void;
  setUserName(is_use_name: boolean): void;
  isUseName(): boolean;
  hasShape(): boolean;
  shapenumber(): number;
  setShapenumber(number: number): void;
  name(): string;
  setName(name: EmbindString): void;
  points(): mxPoints;
  setPoints(points: mxPoints): void;
  textStyleName(): string;
  setTextStyleName(name: EmbindString): void;
  setText(text: EmbindString): void;
  text(): string;
  setLength(length: number): void;
  getLength(): number;
  setScale(scale: number): void;
  getScale(): number;
  setRotate(rotate: number): void;
  getRotate(): number;
  flags(): LineTypeShapeFlags;
  setFlags(flags: LineTypeShapeFlags): void;
  hasShapeFlag(flag: LineTypeShapeFlags): boolean;
  setShapeFlag(flag: LineTypeShapeFlags, on: boolean): void;
}

export interface mxLineType extends IHandledCadObject {
  /**
   * * @brief 克隆当前对象
   *      * @return 返回克隆的 mxLineType 对象
   */
  clone(): mxLineType | null;
  /**
   * * @brief 从另一个 mxLineType 对象复制属性
   *      * @param line_type 源对象
   */
  cloneFrom(line_type: mxLineType | null): void;
  /**
   * * @brief 获取线型名称
   *      * @return 返回线型名称
   */
  name(): string;
  /**
   * * @brief 获取线型描述
   *      * @return 返回线型描述
   */
  description(): string;
  unitConvert(number: number): number;
  /**
   * * @brief 设置单位转换开关
   *      * @param convert 是否开启单位转换
   */
  setUnitConvert(convert: boolean): void;
  /**
   * * @brief 获取虚线段的数量
   *      * @return 返回虚线段的数量
   */
  getNumDashes(): number;
  /**
   * * @brief 获取线型模式的长度
   *      * @return 返回线型模式的长度
   */
  getPatternLength(): number;
  /**
   * * @brief 检查线型模式是否有效
   *      * @return 如果有效返回true，否则返回false
   */
  isValid(): boolean;
  /** * @brief 是否为 ByLayer 线型（按名称判断，不区分大小写） */
  isByLayer(): boolean;
  /** * @brief 是否为 ByBlock 线型（按名称判断，不区分大小写） */
  isByBlock(): boolean;
  /** * @brief 是否为 Continuous 线型（按名称判断，不区分大小写，与 mxConstants::LINETYPE_CONTINUOUS 一致） */
  isContinuous(): boolean;
  /**
   * * @brief 设置缩放比例
   *      * @param scale 缩放比例
   */
  setScale(scale: number): void;
  /**
   * * @brief 获取指定索引的形状
   *      * @param i 形状索引
   *      * @return 返回对应的形状对象
   *      
   *   * @brief 获取指定索引位置的形状
   *   * @param i 形状索引
   *   * @return 返回对应的形状对象
   */
  getShapeAt(i: number): LinetypeDash | null;
  addLineTypeDash(dash: LinetypeDash): void;
  setScaledToFit(is_fit: boolean): void;
  isScaledToFit(): boolean;
}

export interface mxDimStyle extends IHandledCadObject {
  get name(): string;
  set name(value: EmbindString);
  get dimblk(): string;
  set dimblk(value: EmbindString);
  get dimblk1(): string;
  set dimblk1(value: EmbindString);
  dimdle: number;
  get dimtextstylename(): string;
  set dimtextstylename(value: EmbindString);
  get dimblk2(): string;
  set dimblk2(value: EmbindString);
  dimasz: number;
  dimexe: number;
  dimexo: number;
  dimtxt: number;
  dimdli: number;
  dimgap: number;
  dimtsz: number;
  dimscale: number;
  dimlunit: number;
  dimjust: number;
  dimtad: number;
  dimzin: number;
  dimaunit: number;
  dimadec: number;
  dimdec: number;
  dimazin: number;
  dimdsep: number;
  dimtih: boolean;
  dimtoh: boolean;
  tdimtmove: number;
  dimatfit: number;
  dimtix: boolean;
  dimsoxd: boolean;
  dimupt: boolean;
  dimtofl: boolean;
  dimclrt: mxColor;
  dimclrd: mxColor;
  dimclre: mxColor;
  dimtfillclr: mxColor;
  dimtxtdirection: boolean;
  dimcen: number;
  dimfxl: number;
  dimfxlon: boolean;
  dimsd1: boolean;
  dimsd2: boolean;
  dimse1: boolean;
  dimse2: boolean;
  dimlfac: number;
  get dimtxsty(): string;
  set dimtxsty(value: EmbindString);
  get dimpost(): string;
  set dimpost(value: EmbindString);
  dimlwd: LineWeight;
  dimlwe: LineWeight;
  setDimtol(val: boolean): void;
  dimtol(): boolean;
  setDimlim(val: boolean): void;
  dimlim(): boolean;
  setDimalt(val: boolean): void;
  dimalt(): boolean;
  setDimsah(val: boolean): void;
  dimsah(): boolean;
  cloneFrom(dim_style: mxDimStyle | null): void;
  clone(): mxDimStyle | null;
}

export interface mxLayer extends IHandledCadObject {
  get name(): string;
  set name(value: EmbindString);
  get desc(): string;
  set desc(value: EmbindString);
  get linetype(): string;
  set linetype(value: EmbindString);
  color: mxColor;
  frozen: boolean;
  lock: boolean;
  off: boolean;
  printable: boolean;
  lineweight: LineWeight;
  clone(): mxLayer | null;
  cloneFrom(layer: mxLayer | null): void;
  /** * @brief 图层在当前数据库图层表中的稳定 ID（与名称一一对应，由 mxDwgDatabase 维护） */
  layerTableId(): number;
  setLayerTableId(id: number): void;
  isVisible(): boolean;
}

export interface mxTextStyles extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: mxTextStyle | null): void;
  set(_0: number, _1: mxTextStyle | null): boolean;
  get(_0: number): mxTextStyle | null;
}

export interface mxDimStyles extends ClassHandle {
  push_back(_0: mxDimStyle | null): void;
  size(): number;
  set(_0: number, _1: mxDimStyle | null): boolean;
  get(_0: number): mxDimStyle | null;
  resize(_0: number): void;
}

export interface mxPatterns extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: mxPattern | null): void;
  set(_0: number, _1: mxPattern | null): boolean;
  get(_0: number): mxPattern | null;
}

export interface LayoutSpaceInfos extends ClassHandle {
  size(): number;
  resize(_0: number): void;
  push_back(_0: LayoutSpaceInfo): void;
  set(_0: number, _1: LayoutSpaceInfo): boolean;
  get(_0: number): LayoutSpaceInfo;
}

export interface SerializeOptions extends ClassHandle {
  toInt(): number;
  testFlag(f: SerializeOption): boolean;
  hasFlag(f: SerializeOption): boolean;
}

export interface UCS extends ClassHandle {
  getOrigin(): mxPoint;
  setOrigin(p: mxPoint): void;
  getxAis(): mxPoint;
  setxAis(v: mxPoint): void;
  getyAis(): mxPoint;
  setyAis(v: mxPoint): void;
  getAngle(): number;
}

export interface ViewPortTableRecord extends ClassHandle {
  centerPos(): mxPoint;
  setCenterPos(pos: mxPoint): void;
  setWidth(width: number): void;
  width(): number;
  setHeight(height: number): void;
  height(): number;
  viewTarget(): mxPoint;
  setViewTarget(pos: mxPoint): void;
  viewBounds(): mxRect;
}

export interface LayoutSpaceInfo extends ClassHandle {
  get name(): string;
  set name(value: EmbindString);
  paperwidth: number;
  paperheight: number;
  leftmargin: number;
  bottommargin: number;
  rightmargin: number;
  topmargin: number;
  shapes: mxShapes;
  /** @brief 向布局空间追加图形实体 */
  appendShape(shape: mxIShape | null): void;
  clearShapes(): void;
}

export interface mxISelectionCallback extends ClassHandle {
  filter(shape: mxIShape | null): boolean;
}

export interface mxDwgDatabase extends mxIObject {
  viewPortRecord(): ViewPortTableRecord;
  setViewPortRecord(info: ViewPortTableRecord): void;
  /** * @brief 获取所有布局空间信息（不含 Model 模型空间） */
  layoutSpaces(): LayoutSpaceInfos;
  /** * @brief 设置布局空间列表 */
  setLayoutSpaces(layouts: LayoutSpaceInfos): void;
  setUcs(ucs: UCS): void;
  save(features: mxShapes): boolean;
  removeBlock(block_name: EmbindString): boolean;
  /**
   * * @brief 获取数据库中所有图块名称。
   * 	 * @return 返回包含图块名称的列表。
   */
  blockNames(): StringList;
  /**
   * * @brief 获取指定实体的线型模式。
   * 	 * @param shape 实体形状。
   * 	 * @return 返回对应的线型模式对象。
   */
  entityLineType(shape: mxIShape | null): mxLineType | null;
  shxFileBlob(shx_file_name: EmbindString): any;
  setShxFileBlob(shx_file_name: EmbindString, data1: bigint, size: number): void;
  clearShxStyleCache(): void;
  /**
   * * @brief 获取指定实体的颜色。
   * 	 * @param shape 实体形状。
   * 	 * @return 返回对应的颜色值。
   */
  entityColor(shape: mxIShape | null, color: mxColor): mxColor;
  /**
   * * @brief 获取指定实体的宽度。
   * 	 * @param shape 实体形状。
   * 	 * @return 返回对应的宽度值。
   */
  entityWidth(shape: mxIShape | null): number;
  /**
   * * @brief 获取数据库中所有图层。
   * 	 * @return 返回包含图层对象的列表。
   * 	 * 
   * 	 *
   */
  layers(): mxLayers;
  getLayer(layer_name: EmbindString): mxLayer | null;
  /** * @brief 按图层表 ID 取图层（与 mxIShape::layerId 对应） */
  getLayerById(layer_table_id: number): mxLayer | null;
  /**
   * * @brief 添加图层到数据库。
   *      * @param layer 图层对象
   */
  addLayer(layer: mxLayer | null): void;
  layerRgbColor(layer_name: EmbindString): mxColor;
  /**
   * * @brief 修改图层。
   *      * @param layer 图层对象
   */
  modLayer(layer: EmbindString): void;
  /**
   * * @brief 删除图层。
   *      * @param layer 图层名
   */
  removeLayer(layer: EmbindString): void;
  /**
   * * @brief 获取数据库中所有线型模式。
   * 	 * @return 返回包含线型模式对象的列表。
   */
  lineTypes(): mxLineTypes;
  addLineType(line_type: mxLineType | null): void;
  /** 删除线型（保留 ByLayer/ByBlock） */
  removeLineType(line_type_name: EmbindString): boolean;
  /** 若线型表中缺少 ByLayer / ByBlock（如无 dash 的旧读入逻辑遗漏），则补建 */
  ensureReservedLineTypes(): void;
  getLineType(line_type_name: EmbindString): mxLineType | null;
  /**
   * * @brief 获取指定名称的图案对象。
   * 	 * @param pattern_name 图案名称。
   * 	 * @return 返回对应的图案对象。
   */
  patterns(): mxPatterns;
  /**
   * * @brief 获取指定名称的尺寸样式。
   * 	 * @param dim_style 尺寸样式名称。
   * 	 * @return 返回对应的尺寸样式对象。
   */
  getDimStyle(dim_style: EmbindString): mxDimStyle | null;
  /**
   * * @brief 获取数据库中所有尺寸样式。
   *      * @return 返回包含尺寸样式对象的列表。
   */
  dimStyles(): mxDimStyles;
  addDimStyle(text_style: mxDimStyle | null): void;
  /**
   * * @brief 获取当前尺寸样式。
   *      * @return dim_style 尺寸样式对象。
   */
  curDimStyle(): mxDimStyle | null;
  standradDimStyle(): mxDimStyle | null;
  /**
   * * @brief 设置当前尺寸样式。
   *      * @param dim_style 尺寸样式名称。
   */
  setCurDimStyle(dim_style: EmbindString): void;
  /**
   * * @brief 重命名样式。
   *      * @param old_name 旧样式名称。
   *      * @param new_name 新样式名称。
   */
  renameDimStyle(old_name: EmbindString, new_name: EmbindString): void;
  removeDimStyle(dim_name: EmbindString): boolean;
  /** * @brief 获取文字样子列表。 */
  textStyles(): mxTextStyles;
  removeTextStyle(text_style_name: EmbindString): boolean;
  /**
   * <summary>
   *  导入外部参照时需要合并原有块的样式;
   *  </summary>
   *  <param name="database"></param>
   *  <returns></returns>
   */
  mergeStyleFormOther(database: mxDwgDatabase | null): boolean;
  /**
   * * @brief 获取线型比例因子。
   * 	 * @return 返回线型比例因子值。
   */
  lineTypeScale(): number;
  setLineTypeScale(type_scale: number): void;
  saveSvg(svg_file: EmbindString, export_options: ExportOptions): boolean;
  savePDF(pdf_file: EmbindString, export_options: ExportOptions): boolean;
  savePng(png_file: EmbindString, export_options: ExportOptions): boolean;
  rebuildSpatialIndex(): void;
  getFeatures(rect: mxRect, callback: mxISelectionCallback | null): mxShapes;
  getFeatures(rect: mxRect): mxShapes;
  getFeature(point: mxPoint, range_distance: number, query_callback: mxISelectionCallback | null): mxIShape | null;
  allEnities(): mxShapes;
  /**
   * <summary>
   *  获取数据的范围;
   *  </summary>
   *  <returns></returns>
   */
  shapesExtents(): mxRect;
  getMaxID(): number;
  /** * @brief 与再次打开整图前相同：立即释放本库内图元、块/图层表、线型/文字/标注/图案、SHX 字库块、布局与空间索引，便于 map::clear 等在换库前把大块（尤其 _shx_blobs）还回堆。 */
  clearEntireDocument(): void;
  /**
   * * @brief 获取指定名称的文本样式。
   * 	 * @param text_style_name 文本样式名称。
   * 	 * @return 返回对应的文本样式对象。
   */
  entityTextStyle(text_style_name: EmbindString): mxTextStyle | null;
  getOrCreateTextStyle(font_name: EmbindString, big_font_name: EmbindString): mxTextStyle | null;
  addTextStyle(text_style: mxTextStyle | null): void;
  getTextStyle(text_style_name: EmbindString): mxTextStyle | null;
  modifyTextStyle(text_style_name: EmbindString, text_style: mxTextStyle | null): boolean;
  /**
   * * @brief 获取指定名称的图块对象。
   * 	 * @param block_name 图块名称
   * 	 * @return 返回对应的图块对象。
   */
  getBlock(block_name: EmbindString): mxBlockRecord | null;
  /**
   * * @brief 添加图块到数据库。
   * 	 * @param block 图块对象。
   */
  addBlock(block_name: EmbindString, block: mxBlockRecord | null): void;
  /**
   * * @brief 获取指定名称的图案。
   * 	 * @param pattern_name 图案名称。
   * 	 * @return 返回对应的图案对象。
   */
  getPattern(pattern_name: EmbindString): mxPattern | null;
  /**
   * * @brief 打开dwg文件
   * 	 * @param file_name
   * 	 * @param features
   * 	 * @return
   * 	 
   * 	 * @brief 保存dwg文件
   * 	 * @param type 0-dwg 1-dxf
   * 	 * @param version
   * 	 * @param file_name
   * 	 * @param features
   * 	 * @return
   */
  saveFile(save_type: DwgSaveType, file_name: EmbindString, version: DwgVersion): boolean;
  /**
   * * @brief 打开dwg文件
   * 	 * @param file_name
   * 	 * @param features
   * 	 * @return
   * 	 
   * 	 * @brief 保存dwg文件
   * 	 * @param type 0-dwg 1-dxf
   * 	 * @param version
   * 	 * @param file_name
   * 	 * @param features
   * 	 * @return
   */
  saveFile(save_type: DwgSaveType, file_name: EmbindString): boolean;
  unitsValue(): UnitsValue;
  setUnitsValue(units: UnitsValue): void;
  commit(shape: mxIShape | null, commit_flag: CommitFlag): void;
}

export interface TextEditorCaretResult extends ClassHandle {
  baseline(): mxPoint;
  setBaseline(baseline: mxPoint): void;
  inkYmax(): number;
  setInkYmax(inkYmax: number): void;
  inkYmin(): number;
  setInkYmin(inkYmin: number): void;
  valid(): boolean;
  setValid(valid: boolean): void;
}

export interface mxTextShape extends mxIShape {
  position: mxPoint;
  get text(): string;
  set text(value: EmbindString);
  get textstylename(): string;
  set textstylename(value: EmbindString);
  textsize: number;
  widthfactor: number;
  expression: boolean;
  vermode: TextVertMode;
  horzmode: TextHorzMode;
  entityText(): string;
  /** * @brief 设置对齐锚点（世界坐标）。仅写入存储值；几何同步延迟到渲染/外包计算。 */
  setAlignmentPoint(alignment_point: mxPoint): void;
  /**
   * * @brief 获取对齐锚点（世界坐标）。
   *      * @details 非 kTextFit：为存储的对齐点，切换水平/垂直对齐或改文字时保持不变，由之反算插入点。\n
   *      *          kTextFit：为第二端点（终点），与 _position 共同定义布满方向与宽度。
   *      * @return 对齐参考点。
   */
  getAlignmentPoint(): mxPoint;
  /** * @brief MText 内联 TrueType 字体名（如 \\fSimSun|...），优先于文字样式中的字体。 */
  setDrawFontName(font_name: EmbindString): void;
  /** 与 drawMText / getMTextBounds 一致：基线 y=0 时首行上沿 ymax，用于 baselineY → 绘制基线 的换算 */
  measureLineYmax(): number;
  useBounds(): boolean;
  lineTextHeight(): number;
  setDefineBounds(rect: mxRect): void;
  /**
   * * @brief 设置文本为粗体。
   *      * @param is_bold 是否粗体。
   */
  setBold(is_bold: boolean): void;
  isBold(): boolean;
  /**
   * * @brief 设置文本为斜体。
   *      * @param is_italic 是否斜体。
   */
  setItalic(is_italic: boolean): void;
  isItalic(): boolean;
  /**
   * * @brief 获取文本的宽度。
   *      * @return 文本宽度。
   */
  getTextWidth(): number;
  /**
   * * @brief 设置行间距,他是一个比例关系，不是固定高度。
   *      * @param line_spacing 行间距。
   */
  setLineSpacing(line_spacing: number): void;
  /**
   * * @brief 获取行间距。
   *      * @return 当前行间距。
   */
  lineSpacing(): number;
  getRotation(): number;
  setRotation(radius: number): void;
  setXYScale(x_scale: number, y_scale: number): void;
  /** 块引用内属性绘制前注入的镜像/缩放，与 SHX 路径 scale(width*_x,_y) 一致；默认 1。 */
  xyScaleX(): number;
  xyScaleY(): number;
  getActualBounds(): mxRect;
  /** * @brief 仅在 kTextFit 下根据 _position 与 _alignment_point 更新宽度因子与旋转角。 */
  updateFitWidthAndRotationFromAlignmentPoints(): void;
  /** editorText 使用 \\n 换行；cursorIndex 为 UTF-16 字符下标 [0, length] */
  editorCaretAt(editorText: EmbindString, cursorIndex: number): TextEditorCaretResult;
  /** 地图坐标命中编辑器光标位置，返回字符下标 */
  editorCursorFromMapPoint(editorText: EmbindString, mapPoint: mxPoint): number;
  /**
   * * @brief 获取文本样式。
   *      * @return 指向文本样式的指针。
   */
  textStyle(): mxTextStyle | null;
}

export interface mxAttributeDefinition extends mxTextShape {
  setDefaultValue(value: EmbindString): void;
  tag(): string;
  setTag(tag: EmbindString): void;
  setPrompt(prompt: EmbindString): void;
  prompt(): string;
  setIsConstant(is_constrant: boolean): void;
  isConstant(): boolean;
  isVerifiable(): boolean;
  setVerifiable(is_ver: boolean): void;
  toAttribute(): mxAttribute | null;
}

export interface mxAttribute extends mxTextShape {
  lockPositionInBlock(): boolean;
  setLockPositionInBlock(lock: boolean): void;
  tag(): string;
  setTag(tag: EmbindString): void;
}

export interface MTextEditorCaretResult extends ClassHandle {
  baseline(): mxPoint;
  setBaseline(baseline: mxPoint): void;
  inkYmax(): number;
  setInkYmax(inkYmax: number): void;
  inkYmin(): number;
  setInkYmin(inkYmin: number): void;
  valid(): boolean;
  setValid(valid: boolean): void;
}

export interface mxMTextShape extends mxIShape {
  width: number;
  height: number;
  get textstyle(): string;
  set textstyle(value: EmbindString);
  textheight: number;
  rotation: number;
  get contents(): string;
  set contents(value: EmbindString);
  linespacingfactor: number;
  attachmentpoint: AttachmentPoint;
  flowdirection: FlowDirection;
  location(): mxPoint;
  setLocation(location: mxPoint): void;
  /** editorText 使用 \\n 换行；cursorIndex 为 UTF-16 字符下标 [0, length] */
  editorCaretAt(editorText: EmbindString, cursorIndex: number): MTextEditorCaretResult;
  /** 地图坐标命中编辑器光标位置，返回字符下标 */
  editorCursorFromMapPoint(editorText: EmbindString, mapPoint: mxPoint): number;
  entityTextStyle(): mxTextStyle | null;
}

export interface mxTextStyle extends IHandledCadObject {
  get name(): string;
  set name(value: EmbindString);
  get filename(): string;
  set filename(value: EmbindString);
  get fontname(): string;
  set fontname(value: EmbindString);
  isshxfont: boolean;
  widthfactor: number;
  isupsidedown: boolean;
  obliquingangle: number;
  textsize: number;
  isbackwards: boolean;
  /**
   * * @brief 克隆当前对象
   *      * @return 返回克隆的 mxTextStyle 对象
   */
  clone(): mxTextStyle | null;
  /**
   * * @brief 从另一个 mxTextStyle 对象复制属性
   *      * @param text_style 源对象
   */
  cloneFrom(text_style: mxTextStyle | null): void;
  /** DXF 40：固定字高（与 ACadSharp TextStyle.Height 一致） */
  height(): number;
  setHeight(height: number): void;
  lastHeight(): number;
  setLastHeight(last_height: number): void;
  /**
   * * @brief 设置是否垂直
   *      * @param is_vertical 是否垂直
   */
  setIsVertical(is_vertical: boolean): void;
  /**
   * * @brief 获取大字体文件名称
   *      * @return 大字体文件名称
   */
  bigFontFileName(): string;
  /**
   * * @brief 设置大字体文件名称
   *      * @param bigfont_file_name 大字体文件名称
   */
  setBigFontFileName(bigfont_file_name: EmbindString): void;
  /** DWG STYLE 表控制对象句柄（HardPointer → STYLE_CONTROL_OBJ） */
  setStyleControlHandle(handle: bigint): void;
  styleControlHandle(): bigint;
  hasBigFont(): boolean;
  /**
   * * @brief 初始化形状 SHX
   *      * @param database 关联的数据库（用于 per-database 缓存）；为 nullptr 时跳过加载
   */
  initShapeShx(database: mxDwgDatabase | null): void;
  /**
   * * @brief 初始化形状 SHX
   *      * @param database 关联的数据库（用于 per-database 缓存）；为 nullptr 时跳过加载
   */
  initShapeShx(): void;
  /** SHX 矢量路径是否可用（WASM 需 database 内嵌字库或 PC 本地 shxfonts） */
  isShxGraphicsReady(): boolean;
  flags(): StyleFlags;
  setFlags(flags: StyleFlags): void;
  hasStyleFlag(flag: StyleFlags): boolean;
  setStyleFlag(flag: StyleFlags, on: boolean): void;
  mirrorFlag(): TextMirrorFlag;
  setMirrorFlag(flag: TextMirrorFlag): void;
}

export interface mxEllipseShape extends mxCurveShape {
  center: mxPoint;
  fromEllipseParam(center_pos: mxPoint, major_point: mxPoint, minor_point: mxPoint, start_param: number, end_param: number): void;
  isFullEllipse(): boolean;
  switchMajorMinor(): boolean;
  getAngleTo(pos: mxPoint): number;
  setMajorPoint(p: mxPoint): void;
  correctMajorMinor(): void;
  getAngle(): number;
  getRatio(): number;
  setRatio(ratio: number): void;
  getMajorRadius(): number;
  setMajorRadius(radius: number): boolean;
  getMinorRadius(): number;
  setMinorRadius(radius: number): boolean;
  startAngle(): number;
  setStartAngle(param: number): void;
  endAngle(): number;
  setEndAngle(param: number): void;
  getDirection1(): number;
  getCenterPoint(): mxPoint;
  getMinorPoint(): mxPoint;
  getMajorPoint(): mxPoint;
  getAngleAtPoint(pos: mxPoint): number;
  getSimpsonLength(a1: number, a2: number): number;
  moveStartPoint(pos: mxPoint, changeAngleOnly: boolean): void;
  moveEndPoint(pos: mxPoint, changeAngleOnly: boolean): void;
  setMinorPoint(p: mxPoint): void;
  getSweep(): number;
  getSweepParam(): number;
  isClockwise(): boolean;
  paramAtAngle(angle: number): number;
  angleAtParam(param: number): number;
  calcRatio(): number;
  getSampleLine(): mxPolylineShape | null;
}

export interface mxLineShape extends mxCurveShape {
  /**
   * * @brief 获取线的第一个方向
   *      * @return 方向值
   */
  getDirection1(): number;
  /**
   * * @brief 获取线的第二个方向
   *      * @return 方向值
   */
  getDirection2(): number;
  /**
   * * @brief 设置线的长度
   *      * @param l 新长度
   *      * @param fromStart 是否从起点修改
   */
  setLength(l: number, fromStart: boolean): void;
  /**
   * * @brief 设置线的起点
   *      * @param point 新起点
   */
  setStartPoint(point: mxPoint): void;
  /**
   * * @brief  设置新的尾点;
   *      * @return
   */
  setEndPoint(point: mxPoint): void;
  /**
   * * @brief 获取从线的端点到指定点的向量
   *      * @param point 判定的点
   *      * @return 向量
   */
  getVectorFromEndpointTo(point: mxPoint): mxPoint;
  /**
   * * @brief 判断一个点相对于线的位置
   *      * @param point 判定的点
   *      * @return 点的位置
   */
  getSideOfPoint(point: mxPoint): Side;
}

export interface mxArcShape extends mxCurveShape {
  centerpos: mxPoint;
  radius: number;
  startangle: number;
  endangle: number;
  /** * @brief 反转弧形状。 */
  reverse(): void;
  /**
   * * @brief 获取扫过的角度。
   *      * @return 当前扫过的角度
   */
  getSweep(): number;
  /**
   * * @brief 判断是否是完整圆。
   *      * @return 如果是完整圆，返回true；否则返回false
   */
  isFullCircle(): boolean;
  /**
   * * @brief 获取起始点切线的和角度值。
   *      * @return 起始点切线的和角度值
   */
  getDirection1(): number;
  /**
   * * @brief 获取终止点切线的和角度值。
   *      * @return 获取终止点切线的和角度值
   */
  getDirection2(): number;
  /**
   * * @brief 获取弧长。
   *      * @return 当前弧长
   */
  getAngleLength(): number;
  /**
   * * @brief 根据角度获取点。
   *      * @param a 角度
   *      * @return 对应角度的点
   */
  getPointAtAngle(a: number): mxPoint;
  /**
   * * @brief 获取凸度。
   *      * @return 当前凸度
   */
  getBulge(): number;
  /**
   * * @brief 移动起始点位置。
   *      * @param pos 新的起始点位置
   *      * @param keepRadius 是否保持半径不变
   */
  moveStartPoint(pos: mxPoint, keepRadius: boolean): void;
  /**
   * * @brief 移动起始点位置。
   *      * @param pos 新的起始点位置
   *      * @param keepRadius 是否保持半径不变
   */
  moveStartPoint(pos: mxPoint): void;
  isClockwise(): boolean;
  /**
   * * @brief 移动结束点位置。
   *      * @param pos 新的结束点位置
   *      * @param keepRadius 是否保持半径不变
   */
  moveEndPoint(pos: mxPoint, keepRadius: boolean): void;
  /**
   * * @brief 移动结束点位置。
   *      * @param pos 新的结束点位置
   *      * @param keepRadius 是否保持半径不变
   */
  moveEndPoint(pos: mxPoint): void;
  /**
   * * @brief 移动中间点位置。
   *      * @param pos 新的中间点位置
   */
  moveMiddlePoint(pos: mxPoint): void;
  /**
   * * @brief 创建新实例。
   *      * @return 新的mxIShape实例
   */
  newInstance(): mxIShape | null;
  setNormal(normal: mxVector): void;
  normal(): mxVector;
  /**
   * * @brief 将椭圆折线化。angle 是角度;
   *     * @param ds 数据流
   */
  getSampleLine(angle: number): mxPolylineShape | null;
}

export interface mxBlockRecord extends mxIShape {
  subWorlddraw(canvas: mxICanvas | null, block_color: mxColor): void;
  addShape(shape: mxIShape | null): void;
  removeShape(shape: mxIShape | null): void;
  findExpressionText(tag_name: EmbindString): mxTextShape | null;
  getAttributes(): mxShapes;
  getShapes(): mxShapes;
  getOrigin(): mxPoint;
  reflushSpatialIndex(): void;
  setOrigin(origin: mxPoint): void;
  setBlockName(block_name: EmbindString): void;
  getBlockName(): string;
  /** BLOCK entity for this block record (aligned with ACadSharp BlockRecord.BlockEntity). */
  blockBegin(): mxIShape | null;
  setBlockBegin(entity: mxIShape | null): void;
  /** ENDBLK entity for this block record (aligned with ACadSharp BlockRecord.BlockEnd). */
  blockEnd(): mxIShape | null;
  setBlockEnd(entity: mxIShape | null): void;
  hasAttributeDefinition(): boolean;
  hasAttDefsFlag(): boolean;
  setHasAttDefsFlag(value: boolean): void;
  isUnloaded(): boolean;
  setUnloaded(value: boolean): void;
  xRefPath(): string;
  setXRefPath(path: EmbindString): void;
  isExplodable(): boolean;
  setExplodable(value: boolean): void;
  tableFlags(): StyleFlags;
  setTableFlags(flags: StyleFlags): void;
  blockFlags(): BlockRecordTypeFlags;
  setBlockFlags(flags: BlockRecordTypeFlags): void;
}

export interface mxCircleShape extends mxCurveShape {
  centerpos: mxPoint;
  radius: number;
  /**
   * * @brief 判断圆是否封闭。
   *      * @return 如果圆是封闭的，则返回 true。
   */
  isClosed(): boolean;
  /**
   * * @brief 设置圆的封闭状态。
   *      * @param close 新的封闭状态。
   */
  setClose(close: boolean): void;
  /**
   * * @brief 将圆形转换为弧形。
   *      * @param startAngle 起始角度。
   *      * @return mxArcShape 对象。
   */
  toArc(startAngle: number): mxArcShape | null;
  /**
   * * @brief 获取弧的参考点。
   *      * @return 弧的参考点集合。
   */
  getArcReferencePoints(): mxPoints;
  /**
   * * @brief 判断点是否在圆内。
   *      * @param p 目标点。
   *      * @return 如果点在圆内返回 true。
   */
  contains(p: mxPoint): boolean;
  /**
   * * @brief 根据角度获取圆上的点。
   *      * @param a 角度。
   *      * @return 圆上对应角度的点。
   */
  getPointAtAngle(a: number): mxPoint;
}

export interface mxPointShape extends mxIShape {
  position(): mxPoint;
  setPosition(p: mxPoint): void;
  /** OdDbPoint::rotation()，弧度 */
  ecsRotation(): number;
  setEcsRotation(rad: number): void;
  thickness(): number;
  setThickness(t: number): void;
}

export interface mxPolylineShape extends mxCurveShape {
  /**
   * * @brief     是否包含圆弧段
   *      * @return bool  是否包含圆弧段
   */
  hasArc(): boolean;
  /**
   * * @brief     是否有宽度
   *      * @return bool  是否有宽度
   */
  hasWidths(): boolean;
  /**
   * * @brief     是否有统一凸度（即各段凸度角相同）
   *      * @return bool  若所有段凸度角一致则返回 true
   */
  hasConstraintWidth(): boolean;
  /**
   * * @brief   获取顶点集合
   *      * @return mxPoints  顶点集合
   */
  getVertices(): mxPoints;
  /**
   * * @brief    设置顶点
   *      * @param points  顶点集合
   */
  setVertices(points: mxPoints): void;
  /**
   * * @brief    设置顶点及凸度数据
   *      * @param points  顶点集合
   *      * @param bulges  凸度集合
   *      * @param points_z Z 坐标集合，可选
   */
  setVertices(points: mxPoints, bulges: DoubleList, points_z: DoubleList): void;
  /**
   * * @brief    设置顶点及凸度数据
   *      * @param points  顶点集合
   *      * @param bulges  凸度集合
   *      * @param points_z Z 坐标集合，可选
   */
  setVertices(points: mxPoints, bulges: DoubleList): void;
  /**
   * * @brief    添加顶点
   *      * @param point  顶点坐标
   *      * @param bulge  凸度，默认为 0.0
   *      * @param start_width  起始宽度，默认为 0.0
   *      * @param end_width  结束宽度，默认为 0.0
   */
  appendVertex(point: mxPoint, bulge: number, start_width: number, end_width: number): void;
  /**
   * * @brief    添加顶点
   *      * @param point  顶点坐标
   *      * @param bulge  凸度，默认为 0.0
   *      * @param start_width  起始宽度，默认为 0.0
   *      * @param end_width  结束宽度，默认为 0.0
   */
  appendVertex(point: mxPoint, bulge: number, start_width: number): void;
  /**
   * * @brief    添加顶点
   *      * @param point  顶点坐标
   *      * @param bulge  凸度，默认为 0.0
   *      * @param start_width  起始宽度，默认为 0.0
   *      * @param end_width  结束宽度，默认为 0.0
   */
  appendVertex(point: mxPoint, bulge: number): void;
  /**
   * * @brief    添加顶点
   *      * @param point  顶点坐标
   *      * @param bulge  凸度，默认为 0.0
   *      * @param start_width  起始宽度，默认为 0.0
   *      * @param end_width  结束宽度，默认为 0.0
   */
  appendVertex(point: mxPoint): void;
  prependVertex(point: mxPoint, bulge: number, start_width: number, end_width: number): void;
  prependVertex(point: mxPoint, bulge: number, start_width: number): void;
  prependVertex(point: mxPoint, bulge: number): void;
  prependVertex(point: mxPoint): void;
  /** * @brief  移除最后一个顶点 */
  removeLastVertex(): void;
  clearVertices(): void;
  lastVertex(): mxPoint;
  /**
   * * @brief    设置闭合状态
   *      * @param on  是否闭合
   */
  setClosed(on: boolean): void;
  /**
   * * @brief     是否闭合
   *      * @return bool  是否闭合
   */
  isClosed(): boolean;
  /**
   * * @brief     是否几何闭合（首尾点重合）
   *      * @param tolerance  容差，默认为 1e-6
   *      * @return bool  是否几何闭合
   */
  isGeometricallyClosed(tolerance: number): boolean;
  /**
   * * @brief     是否几何闭合（首尾点重合）
   *      * @param tolerance  容差，默认为 1e-6
   *      * @return bool  是否几何闭合
   */
  isGeometricallyClosed(): boolean;
  /**
   * * @brief 转为逻辑闭合状态
   *      * @param tolerance  容差，默认为 1e-6
   *      * @return bool  是否转为逻辑闭合
   */
  toLogicallyClosed(tolerance: number): boolean;
  /**
   * * @brief 转为逻辑闭合状态
   *      * @param tolerance  容差，默认为 1e-6
   *      * @return bool  是否转为逻辑闭合
   */
  toLogicallyClosed(): boolean;
  /**
   * * @brief    顶点数量
   *      * @return int  顶点数量
   */
  countVertices(): number;
  /**
   * * @brief      段数量
   *      * @return int  段数量
   */
  countSegments(): number;
  /**
   * * @brief    指定段是否为直线
   *      * @param bulge  凸度
   *      * @return bool  是否为直线
   */
  isStraight(bulge: number): boolean;
  /**
   * * @brief   获取指定索引的段
   *      * @param index  索引
   *      * @return mxObject<mxIShape> 指定段
   */
  getSegmentAt(index: number): mxIShape | null;
  /**
   * * @brief  移动指定索引的顶点
   *      * @param index  索引
   *      * @param offset  移动偏移量
   */
  moveVertexAt(index: number, offset: mxPoint): void;
  /**
   * * @brief   指定位置设置顶点数据
   *      * @param index  索引
   *      * @param point  顶点坐标
   *      * @param bulge  凸度，默认为 0.0
   */
  setVertexAt(index: number, point: mxPoint, bulge: number): void;
  /**
   * * @brief   指定位置设置顶点数据
   *      * @param index  索引
   *      * @param point  顶点坐标
   *      * @param bulge  凸度，默认为 0.0
   */
  setVertexAt(index: number, point: mxPoint): void;
  /**
   * * @brief   获取指定索引的顶点
   *      * @param i  索引
   *      * @return mxPoint  顶点坐标
   */
  getVertexAt(i: number): mxPoint;
  getConstantWidth(): number;
  setConstantWidth(width: number): void;
  /**
   * * @brief     是否有弧段
   *      * @return bool  是否有弧段
   */
  hasArcSegments(): boolean;
  /**
   * * @brief  移动指定索引的段
   *      * @param index  索引
   *      * @param offset  移动偏移量
   */
  moveSegmentAt(index: number, offset: mxPoint): void;
  /**
   * * @brief    指定段是否为直线
   *      * @param bulge  凸度
   *      * @return bool  是否为直线
   */
  isStraight(bulge: number): boolean;
  /**
   * * @brief   获取离指定点最近的顶点索引
   *      * @param point 指定点
   *      * @return int  顶点索引
   */
  getClosestVertex(point: mxPoint): number;
  /**
   * * @brief   获取离指定点最近的段索引
   *      * @param point 指定点
   *      * @return int  段索引
   */
  getClosestSegment(point: mxPoint): number;
  /**
   * * @brief     是否包含指定形状
   *      * @param shape 指定形状
   *      * @return bool  是否包含指定形状
   */
  containsShape(shape: mxIShape | null): boolean;
  /**
   * * @brief 闭合多段线作为区域，与图元是否相交（交选用：边界相交或图元落在区域内部）
   *      * @param shape 待测图元
   */
  intersectsRegion(shape: mxIShape | null): boolean;
  /**
   * * @brief    指定点是否在形状内部
   *      * @param point 指定点
   *      * @param borderIsInside  边界是否算内部，默认为 false
   *      * @param tolerance  容差，默认为 1e-4
   *      * @return bool 指定点是否在形状内部
   */
  contains(point: mxPoint, borderIsInside: boolean, tolerance: number): boolean;
  /**
   * * @brief    指定点是否在形状内部
   *      * @param point 指定点
   *      * @param borderIsInside  边界是否算内部，默认为 false
   *      * @param tolerance  容差，默认为 1e-4
   *      * @return bool 指定点是否在形状内部
   */
  contains(point: mxPoint, borderIsInside: boolean): boolean;
  /**
   * * @brief    指定点是否在形状内部
   *      * @param point 指定点
   *      * @param borderIsInside  边界是否算内部，默认为 false
   *      * @param tolerance  容差，默认为 1e-4
   *      * @return bool 指定点是否在形状内部
   */
  contains(point: mxPoint): boolean;
  /**
   * * @brief      设置为多边形类型
   *      * @param is_polygon  是否为多边形
   */
  setIsPolygon(is_polygon: boolean): void;
  /**
   * * @brief   获取点集合
   *      * @return const mxPoints&  点集合
   *      
   *      * @brief   获取凸度集合（由内部合并存储展开）
   */
  getBulges(): DoubleList;
  /** * @brief   获取起始宽度集合（由内部合并存储展开） */
  getStartWidths(): DoubleList;
  setStartWidths(widths: DoubleList): void;
  /** * @brief   获取结束宽度集合（由内部合并存储展开） */
  getEndWidths(): DoubleList;
  setEndWidths(widths: DoubleList): void;
  setPLineGen(is_on: boolean): void;
  hasPLineGen(): boolean;
  getClosesetSegment(point: mxPoint, start_index: number): number;
  getClosesetSegment(point: mxPoint): number;
  setPolylineType(type: PolylineType): void;
  polylineType(): PolylineType;
}

export interface XDAttributes extends ClassHandle {
  add(_0: mxAttribute | null): void;
  size(): number;
  get(_0: number): mxAttribute | null | undefined;
  set(_0: number, _1: mxAttribute | null): boolean;
}

export interface mxBlockReferenceShape extends mxIShape {
  position: mxPoint;
  get blockname(): string;
  set blockname(value: EmbindString);
  scalefactors: mxPoint;
  rotation: number;
  /**
   * * @brief 获取形状爆炸后的所有部分。
   *      * @return mxShapes 形状的多个部分。
   */
  getExplode(): mxShapes;
  /**
   * * @brief 获取列和行的偏移量（普通块引用恒为原点；阵列块见 mxMInsertBlock）。
   *      * @param col 列索引。
   *      * @param row 行索引。
   *      * @param rotated 是否在块旋转后坐标系中计算偏移。
   *      * @return mxPoint 相对插入点的偏移。
   */
  getColumnRowOffset(col: number, row: number, rotated: boolean): mxPoint;
  setFilter(points: mxPoints): void;
  getFilter(): mxPoints;
  setFilterEnabled(is_enable: boolean): void;
  isFilterEnabled(): boolean;
  /** 动态块参数个数（可见性等），无参数时为 0 */
  blockParameterCount(): number;
  isDynamicBlock(): boolean;
  hasVisiableSubEntity(shape_id: bigint): boolean;
  referenceShape(): mxBlockRecord | null;
  /**
   * * @brief 添加属性定义。
   *      * @param attribute_name 属性名称。
   *      * @param text 属性对应的文本形状。
   */
  addAttribute(attribute_name: EmbindString, text: mxAttribute | null): void;
  clearallAttribute(): void;
  getAttributes(): XDAttributes;
  hasAttribute(): boolean;
  getAttribute(tag: EmbindString): mxAttribute | null;
}

export interface mxMInsertBlock extends mxBlockReferenceShape {
  columnCount(): number;
  setColumnCount(count: number): void;
  rowCount(): number;
  setRowCount(count: number): void;
  columnSpacing(): number;
  setColumnSpacing(spacing: number): void;
  rowSpacing(): number;
  setRowSpacing(spacing: number): void;
}

export interface mxPathArrayBlock extends mxBlockReferenceShape {
  clearInstances(): void;
  itemCount(): number;
  setItemCount(count: number): void;
  itemSpacing(): number;
  setItemSpacing(spacing: number): void;
  method(): number;
  setMethod(method: number): void;
  alignItems(): boolean;
  setAlignItems(align_items: boolean): void;
}

export interface mxTableCellStyle extends ClassHandle {
  backgroundColor(): mxColor;
  setBackgroundColor(v: mxColor): void;
  textColor(): mxColor;
  setTextColor(v: mxColor): void;
  borderColor(): mxColor;
  setBorderColor(v: mxColor): void;
  textSize(): number;
  setTextSize(v: number): void;
  fontName(): string;
  setFontName(v: EmbindString): void;
  borderWidth(): number;
  setBorderWidth(v: number): void;
  /** 创建行/列时自动合并：用于行样式时整行合并，用于列样式时整列合并 */
  mergeOnCreation(): boolean;
  setMergeOnCreation(v: boolean): void;
}

export interface mxTableStyle extends ClassHandle {
  borderColor(): mxColor;
  setBorderColor(v: mxColor): void;
  borderWidth(): number;
  setBorderWidth(v: number): void;
  cellPadding(): number;
  setCellPadding(v: number): void;
  /** @brief 按 key 获取样式，不存在则返回默认数据样式 */
  cellStyle(key: EmbindString): mxTableCellStyle;
  /** @brief 设置样式 */
  setCellStyle(key: EmbindString, style: mxTableCellStyle): void;
  /** @brief 默认单元格样式（等同 cellStyle(data)），兜底用 */
  defaultCellStyle(): mxTableCellStyle;
  setDefaultCellStyle(style: mxTableCellStyle): void;
}

export interface mxTableMergeRegion extends ClassHandle {
  startRow(): number;
  setStartRow(v: number): void;
  startCol(): number;
  setStartCol(v: number): void;
  endRow(): number;
  setEndRow(v: number): void;
  endCol(): number;
  setEndCol(v: number): void;
}

export interface mxTableCellData extends ClassHandle {
  text(): string;
  setText(v: EmbindString): void;
  rowSpan(): number;
  setRowSpan(v: number): void;
  colSpan(): number;
  setColSpan(v: number): void;
  horizontalAlign(): number;
  setHorizontalAlign(v: number): void;
  verticalAlign(): number;
  setVerticalAlign(v: number): void;
  /** @brief 单元格字高，0 表示使用样式中的字高 */
  textSize(): number;
  setTextSize(v: number): void;
  /** @brief 单元格文字颜色，无效表示使用样式中的颜色 */
  textColor(): mxColor;
  setTextColor(v: mxColor): void;
}

export interface mxTableShape extends mxBlockReferenceShape {
  tablewidth: number;
  tableheight: number;
  rowcount: number;
  columncount: number;
  /** @brief 设置列宽（索引，宽度），超出时均匀分配 */
  setColumnWidth(col: number, width: number): void;
  /** @brief 获取列宽 */
  columnWidth(col: number): number;
  /** @brief  设置行高（索引，高度） */
  setRowHeight(row: number, height: number): void;
  /** @brief 获取行高 */
  rowHeight(row: number): number;
  /** @brief 根据宽高自动初始化行列（均匀分配） */
  resize(rows: number, cols: number): void;
  /** @brief 设置行/列的单元格样式键（引用 tableStyle.cellStyles 中的 key），未设置时默认 Data */
  setRowStyleKey(row: number, key: EmbindString): void;
  rowStyleKey(row: number): string;
  setColStyleKey(col: number, key: EmbindString): void;
  colStyleKey(col: number): string;
  /** @brief 设置单元格文本 */
  setCellText(row: number, col: number, text: EmbindString): void;
  /** @brief 获取单元格文本 */
  cellText(row: number, col: number): string;
  /** @brief 设置单元格字高（0 表示使用样式字高） */
  setCellTextSize(row: number, col: number, size: number): void;
  /** @brief 获取单元格有效字高（单元格覆盖或样式字高） */
  cellTextSize(row: number, col: number): number;
  /** @brief 设置单元格文字颜色（无效表示使用样式颜色） */
  setCellTextColor(row: number, col: number, color: mxColor): void;
  /** @brief 获取单元格有效文字颜色（单元格覆盖或样式颜色） */
  cellTextColor(row: number, col: number): mxColor;
  /** @brief 合并单元格 (startRow, startCol) 到 (endRow, endCol) */
  mergeCells(startRow: number, startCol: number, endRow: number, endCol: number): void;
  /** @brief 取消合并 */
  unmergeCells(row: number, col: number): void;
  /** @brief 获取单元格的合并区域，若不是合并单元格返回 nullptr */
  getMergeRegion(row: number, col: number): mxTableMergeRegion | null;
  /** @brief 设置表格样式 */
  setTableStyle(style: mxTableStyle): void;
  /** @brief 获取表格样式 */
  tableStyle(): mxTableStyle;
  /** @brief 设置默认单元格样式 */
  setDefaultCellStyle(style: mxTableCellStyle): void;
  /** @brief 获取默认单元格样式（等同 Data 样式） */
  defaultCellStyle(): mxTableCellStyle;
  /** @brief 设置单元格样式 */
  setCellStyle(row: number, col: number, style: mxTableCellStyle): void;
  /** @brief 获取单元格样式（含合并的主单元格） */
  getCellStyle(row: number, col: number): mxTableCellStyle;
  /** @brief 清除单元格样式覆盖 */
  clearCellStyle(row: number, col: number): void;
  /** @brief 获取单元格数据（合并单元格时返回主单元格数据） */
  getCellData(row: number, col: number): mxTableCellData;
  /** @brief 自动调整某一个行的行高 */
  autoFitRowHeight(row: number): void;
  autoFitAllRowHeights(): void;
  /** @brief 设置单元格水平对齐 */
  setCellHAlign(row: number, col: number, align: mxTableHAlign): void;
  /** @brief 获取单元格水平对齐 */
  getCellHAlign(row: number, col: number): mxTableHAlign;
  /** @brief 设置单元格垂直对齐 */
  setCellVAlign(row: number, col: number, align: mxTableVAlign): void;
  /** @brief 获取单元格垂直对齐 */
  getCellVAlign(row: number, col: number): mxTableVAlign;
  /** @brief 设置单元格对齐方式（水平+垂直组合） */
  setCellAlignment(row: number, col: number, align: mxTableCellAlignment): void;
  /** @brief 获取单元格对齐方式 */
  getCellAlignment(row: number, col: number): mxTableCellAlignment;
  /** @brief 设置所有单元格的统一对齐方式 */
  setAllCellsAlignment(align: mxTableCellAlignment): void;
  /** @brief 设置表格方向（向上/向下） */
  setTableDirection(direction: mxTableDirection): void;
  /** @brief 获取表格方向 */
  tableDirection(): mxTableDirection;
}

export interface mxMLineShape extends mxCurveShape {
  vertices(): mxPoints;
  numVertices(): number;
  clearGeometry(): void;
  reserveGeometry(n: number): void;
  addVertexWithDirections(pt: mxPoint, axis: mxVector, miter: mxVector): void;
  mlineStyleName(): string;
  setMlineStyleName(n: EmbindString): void;
  mlineScale(): number;
  setMlineScale(s: number): void;
  normal(): mxVector;
  setNormal(n: mxVector): void;
  closedMline(): boolean;
  setClosedMline(c: boolean): void;
  suppressStartCaps(): boolean;
  setSuppressStartCaps(v: boolean): void;
  suppressEndCaps(): boolean;
  setSuppressEndCaps(v: boolean): void;
  axes(): mxVectors;
  miters(): mxVectors;
  /** MLINESTYLE 各平行线相对中心线的偏移（与 AutoCAD 样式一致，显示时再乘 mlineScale）。为空时按双线默认 ±0.25 绘制。 */
  elementOffsets(): DoubleList;
  setElementOffsets(offsets: DoubleList): void;
  clearElementOffsets(): void;
  justification(): mxMLineJustification;
  setJustification(j: mxMLineJustification): void;
}

export interface mxDimensionShape extends mxIShape {
  dimexo: number;
  dimexe: number;
  dimcen: number;
  dimasz: number;
  dimclrd: mxColor;
  dimclre: mxColor;
  dimgap: number;
  dimtxt: number;
  dimjust: number;
  dimtad: number;
  dimtih: boolean;
  dimtoh: boolean;
  dimadec: number;
  get dimpost(): string;
  set dimpost(value: EmbindString);
  isdimsd1: boolean;
  isdimsd2: boolean;
  isdimse1: boolean;
  isdimse2: boolean;
  adjustExtensionLineFixLength(extLine1: mxLineShape | null, extLine2: mxLineShape | null, addDimExe: boolean): void;
  getDimensionLineShapes(p1: mxPoint, p2: mxPoint, arrow1: boolean, arrow2: boolean, angleHint: number): mxShapes;
  getDimensionLineShapes(p1: mxPoint, p2: mxPoint, arrow1: boolean, arrow2: boolean): mxShapes;
  getArrow(position: mxPoint, direction: number): mxShapes;
  /**
   * * @brief 获取角度
   *      * @return double 角度
   */
  getAngle(): number;
  /**
   * * @brief 获取测量值
   *      * @return double 测量值
   */
  getMeasuredValue(): number;
  /**
   * * @brief 重新计算定义点
   *      * @param oldExtPoint1 旧外部端点1
   *      * @param oldExtPoint2 旧外部端点2
   *      * @param newExtPoint1 新外部端点1
   *      * @param newExtPoint2 新外部端点2
   */
  recomputeDefinitionPoint(oldExtPoint1: mxPoint, oldExtPoint2: mxPoint, newExtPoint1: mxPoint, newExtPoint2: mxPoint): void;
  /**
   * * @brief 获取自动标签
   *      * @return dan::mxString 自动标签
   */
  getAutoLabel(): string;
  /** * @brief 圆心标记/中心线的有效长度（|dimcen| * dimscale） */
  entityDimcen(): number;
  entityDimasz(): number;
  dimTextStyle(): string;
  setTextStyle(dim_style: EmbindString): void;
  getEntityDimClrd(): mxColor;
  getEntityDimClrt(): mxColor;
  getEntityDimClre(): mxColor;
  entityDimGap(): number;
  entityDimTxt(): number;
  /**
   * * @brief 获取标注小数位数
   *      * @return int 标注小数位数
   */
  getDimdec(): number;
  /**
   * * @brief 获取标注精度
   *      * @return int 标注精度
   */
  getDimazin(): number;
  /**
   * * @brief 获取标注分隔符
   *      * @return int 标注分隔符
   */
  getDimdsep(): number;
  /**
   * * @brief 在尺寸界线之间绘制尺寸线.
   *      * @return bool 0-不绘制 1-绘制
   */
  getDimtofl(): boolean;
  /**
   * * @brief 获取是否使用弓形标记
   *      * @return bool 是否使用弓形标记
   */
  useArchTick(): boolean;
  /**
   * * @brief 获取标注块名
   *      * @return dan::mxString 标注块名
   */
  getDimblk(): string;
  /**
   * * @brief 获取标注块名1
   *      * @return dan::mxString 标注块名1
   */
  getDimblk1(): string;
  /**
   * * @brief 获取标注块名2
   *      * @return dan::mxString 标注块名2
   */
  getDimblk2(): string;
  hasDimBlockInfo(): boolean;
  /**
   * * @brief 获取外部线条是否固定,值是 DIMFXLON
   *      * @return bool 外部线条是否固定
   */
  isExtLineFix(): boolean;
  /**
   * * @brief 设置外部线条是否固定 DIMFXLON
   *      * @param on 是否固定
   */
  setExtLineFix(on: boolean): void;
  /**
   * * @brief 获取外部线段固定长度 DIMFXL
   *      * @return double 外部线段固定长度
   */
  getExtLineFixLength(): number;
  /**
   * * @brief 设置外部线段固定长度
   *      * @param v 长度
   */
  setExtLineFixLength(v: number): void;
  /**
   * * @brief 获取尺寸界线原点1
   *      * @return mxPoint 尺寸界线原点1
   */
  extensionPoint1(): mxPoint;
  /**
   * * @brief 设置尺寸界线原点1
   *      * @param p 点
   */
  setExtensionPoint1(p: mxPoint): void;
  /**
   * * @brief 获取尺寸界线原点2
   *      * @return mxPoint 尺寸界线原点2
   */
  extensionPoint2(): mxPoint;
  /**
   * * @brief 设置尺寸界线原点2
   *      * @param point 点
   */
  setExtensionPoint2(point: mxPoint): void;
  /**
   * * @brief 获取高度
   *      * @return double 高度
   */
  height(): number;
  /**
   * * @brief 设置高度
   *      * @param h 高度值
   */
  setHeight(h: number): void;
  /**
   * * @brief 更新箭头位置1
   *      * @param p 点
   */
  updateArrowPos1(p: mxPoint): void;
  /**
   * * @brief 更新箭头位置2
   *      * @param p 点
   */
  updateArrowPos2(p: mxPoint): void;
  /**
   * * @brief 设置标注样式
   *      * @param name 样式名称
   *      * @param updateInfo 是否更新信息，默认为true
   */
  setDimStyle(name: EmbindString, updateInfo: boolean): void;
  /**
   * * @brief 设置标注样式
   *      * @param name 样式名称
   *      * @param updateInfo 是否更新信息，默认为true
   */
  setDimStyle(name: EmbindString): void;
  /** * @brief 更新文本宽度因子 */
  upDateTextWidthFactor(): void;
  /**
   * * @brief 获取标注样式
   *      * @return mxObject<mxDimStyle> 标注样式对象
   */
  getDimStyle(): mxDimStyle | null;
  /**
   * * @brief 获取长度
   *      * @return double 长度
   */
  getLength(): number;
  /**
   * * @brief 设置定义点
   *      * @param p 定义点
   */
  setDefinitionPoint(p: mxPoint): void;
  /**
   * * @brief 设置文本位置
   *      * @param p 文本位置
   */
  setTextPosition(p: mxPoint): void;
  /**
   * * @brief 更新文本位置到中心
   *      * @param p 中心点
   */
  updateTextPositionCenter(p: mxPoint): void;
  /**
   * * @brief 获取文本位置
   *      * @return mxPoint 文本位置
   */
  getTextPosition(): mxPoint;
  /** * @brief 更新形状 */
  update(): void;
  /**
   * * @brief 获取块名1
   *      * @return dan::mxString 块名1
   */
  getBlock1(): string;
  /**
   * * @brief 设置块名1
   *      * @param n 块名
   */
  setBlock1(n: EmbindString): void;
  setBlock(blk: EmbindString): void;
  /**
   * * @brief 获取块名2
   *      * @return dan::mxString 块名2
   */
  getBlock2(): string;
  /**
   * * @brief 设置块名2
   *      * @param n 块名
   */
  setBlock2(n: EmbindString): void;
  /**
   * * @brief 设置标注比例  
   *      * @param v 比例值
   */
  setDimScale(v: number): void;
  /**
   * * @brief 
   *     * @return double 标注比例
   */
  getDimScale(): number;
  /** * @brief 尺寸线范围,这个是向外扩的范围 */
  setDimDle(dle: number): void;
  dimDle(): number;
  entityDimDle(): number;
  /**
   * * @brief 设置标注线性比例
   *      * @param factor 比例值
   */
  setDimLFac(factor: number): void;
  /**
   * * @brief 获取标注线性比例
   *      * @return double 标注线性比例
   */
  getDimLFac(): number;
  setDimclrt(color: mxColor): void;
  getDimclrt(): mxColor;
  /**
   * * @brief 获取形状集合
   *      * @return mxShapes 形状集合
   */
  _getShapes(): mxShapes;
  calcShapes(): void;
  /**
   * * @brief 渲染线段
   *      * @param ext_info 扩展信息
   *      * @param points 点集合
   *      * @param canvas 画布对象
   */
  renderLine(color: mxColor, points: mxPoints, canvas: mxICanvas | null): void;
  /**
   * * @brief 检查是否有自定义文本位置
   *      * @return bool 是否有自定义文本位置
   */
  isUsingDefaultTextPosition(): boolean;
  useDefaultTextPosition(): void;
  useSetTextPosition(): void;
  /**
   * * @brief 更新文本位置
   *      * @param text 文本
   *      * @param textWidth 文本宽度
   *      * @param dimLine1 尺寸线1
   *      * @param dimLine2 尺寸线2
   *      * @param corrected 是否修正
   */
  updateTextPosition(text: EmbindString, textWidth: number, dimLine1: mxPoint, dimLine2: mxPoint, corrected: boolean): void;
  /**
   * * @brief 更新外部箭头
   *      * @param p1 箭头1位置
   *      * @param p2 箭头2位置
   */
  updateOutsideArrow(p1: mxPoint, p2: mxPoint): void;
  /**
   * * @brief 检查箭头是否有空间
   *      * @param dimLineLength 尺寸线长度
   *      * @return bool 是否有空间
   */
  hasSpaceForArrows(dimLineLength: number): boolean;
  getTextRotation(): number;
  setTextRotation(rotation: number): void;
  /**
   * /**
   *      * @brief 检查箭头1是否翻转
   *      * @return bool 是否翻转
   */
  isArrow1Flipped(): boolean;
  /**
   * * @brief 设置箭头1翻转状态
   *      * @param on 是否翻转
   */
  setArrow1Flipped(on: boolean): void;
  /**
   * * @brief 检查箭头2是否翻转
   *      * @return bool 是否翻转
   */
  isArrow2Flipped(): boolean;
  /**
   * * @brief 设置箭头2翻转状态
   *      * @param on 是否翻转
   */
  setArrow2Flipped(on: boolean): void;
  /** * @brief 设置替换文字,非测量文字; */
  setPlaceholderText(text: EmbindString): void;
  getPlaceholderText(): string;
  /**
   * * @brief 获取测量值
   *      * @param resolveAutoMeasurement 是否解决自动测量
   *      * @return dan::mxString 测量值
   */
  getMeasurement(resolveAutoMeasurement: boolean): string;
  /** * @brief 初始化文本数据 */
  initTextData(): void;
  setTextColor(color: mxColor): void;
  getTextColor(): mxColor;
  /**
   * * @brief 获取尺寸点
   *      * @return const mxPoint& 尺寸点
   */
  dimPoint(): mxPoint;
  setDimPoint(p: mxPoint): void;
  /**
   * * @brief 获取标注类型
   *      * @return DimensionType 标注类型
   */
  getDimensionType(): DimensionType;
}

export interface mxDimAlignedShape extends mxDimensionShape {
}

export interface mxDimRotatedShape extends mxDimensionShape {
  getRotation(): number;
  setRotation(radius: number): void;
  /**
   * * @brief 获取标注点
   *      * @return 返回标注点集合
   */
  getDimPoints(): mxPoints;
}

export interface mxDimAngularShape extends mxDimensionShape {
  /**
   * * @brief 设置尺寸界线1的起始点。
   *      * @param p 尺寸界线1的起始点。
   */
  setExtensionLine1Start(p: mxPoint): void;
  /**
   * * @brief 获取尺寸界线1的起始点。
   *      * @return 尺寸界线1的起始点。
   */
  getExtensionLine1Start(): mxPoint;
  /**
   * * @brief 设置尺寸界线1的结束点。
   *      * @param p 尺寸界线1的结束点。
   */
  setExtensionLine1End(p: mxPoint): void;
  /**
   * * @brief 获取尺寸界线1的结束点。
   *      * @return 尺寸界线1的结束点。
   */
  getExtensionLine1End(): mxPoint;
  /**
   * * @brief 设置尺寸界线2的起始点。
   *      * @param p 尺寸界线2的起始点。
   */
  setExtensionLine2Start(p: mxPoint): void;
  /**
   * * @brief 获取尺寸界线2的起始点。
   *      * @return 尺寸界线2的起始点。
   */
  getExtensionLine2Start(): mxPoint;
  /**
   * * @brief 设置尺寸界线2的结束点。
   *      * @param p 尺寸界线2的结束点。
   */
  setExtensionLine2End(p: mxPoint): void;
  /**
   * * @brief 获取尺寸界线2的结束点。
   *      * @return 尺寸界线2的结束点。
   */
  getExtensionLine2End(): mxPoint;
  /**
   * * @brief 设置标注弧的位置。
   *      * @param p 标注弧的位置。
   */
  setDimArcPosition(p: mxPoint): void;
  /**
   * * @brief 获取标注弧的位置。
   *      * @return 标注弧的位置。
   */
  getDimArcPosition(): mxPoint;
  /**
   * * @brief 获取中心点。
   *      * @return 中心点。
   */
  getCenter(): mxPoint;
  /**
   * * @brief 设置弧形。
   *      * @param arc 指向弧形的指针。
   */
  setArc(arc: mxArcShape | null): void;
  /**
   * * @brief 获取标注弧。
   *      * @return 指向标注弧的对象。
   */
  getDimensionArc(): mxArcShape | null;
}

export interface mxDimAngular2LShape extends mxDimAngularShape {
  /**
   * * @brief 获取尺寸界线1的起始点
   *      * @return 尺寸界线1的起始点
   */
  getExtensionLine1Start(): mxPoint;
  /**
   * * @brief 获取弧形状
   *      * @return 当前的弧对象指针
   */
  getArc(): mxArcShape | null;
}

export interface mxDimAngular3PShape extends mxDimAngularShape {
  /**
   * * @brief 获取弧形状
   *      * @return 当前的弧对象指针
   */
  getArc(): mxArcShape | null;
  /**
   * * @brief 设置中心点
   *      * @param p 新的中心点
   */
  setCenter(p: mxPoint): void;
}

export interface mxImageShape extends mxIShape {
  setUseSvgColor(is_svg_color: boolean): void;
  setImagePath(file_name: EmbindString): void;
  getImagePath(): string;
  /**
   * * @brief 用 SVG path 元素的 d 属性字符串设置矢量图；内部拼成完整 SVG 文档，走与 kSvg 相同的解析与绘制路径。
   * 	 * @param path_d path 的 d 值（不含引号）；文档的 width/height 与 viewBox 由解析后的几何外包自动得出，失败时回退为 100×100。
   */
  setSvgPathData(path_d: EmbindString): void;
  setPosition(pos: mxPoint): void;
  setImage(data1: bigint, size: number, image_type: ImageType): void;
}

export interface mxHatchShape extends mxIShape {
  /**
   * * @brief 获取第一个方向
   *      * @return 第一个方向的值
   */
  getDirection1(): number;
  /**
   * * @brief 获取第二个方向
   *      * @return 第二个方向的值
   */
  getDirection2(): number;
  getArea(): number;
  /**
   * * @brief 从端点到给定点的向量
   *      * @param point 给定点
   *      * @return 向量
   */
  getVectorFromEndpointTo(point: mxPoint): mxPoint;
  worlddraw2(canvas: mxICanvas | null): void;
  /**
   * * @brief 渲染形状
   *      * @param canvas 画布对象
   *      * @param outline 轮廓形状
   */
  _render(canvas: mxICanvas | null, outline: mxIShape | null): void;
  _getLoopPath(canvas: mxICanvas | null, outline: mxIShape | null): mxPath | null;
  /**
   * * @brief 获取与线段相关的段
   *      * @param line 指向线段的指针
   *      * @return 线段集合
   *      
   *      * @brief 判断点是否在形状内
   *      * @param point 给定点
   *      * @return 如果点在形状内返回true，否则返回false
   */
  contains(point: mxPoint): boolean;
  /**
   * * @brief 添加一个环形状
   *      * @param shape 待添加的形状
   */
  addLoop(shape: mxIShape | null): void;
  /**
   * * @brief 移除一个环形状.
   *      * @param index 待移除的环形状索引
   */
  removeLoop(index: number): void;
  /**
   * * @brief 获取环形状数量.
   *      * @return 环形状数量
   */
  getLoopCount(): number;
  /**
   * * @brief 获取环形状.
   *      * @param index 环形状索引
   *      * @return 环形状
   */
  getLoop(index: number): mxIShape | null;
  /**
   * * @brief 设置图案名称
   *      * @param pattern_name 图案名称
   */
  setPatternName(pattern_name: EmbindString): void;
  /**
   * * @brief 获取图案名称
   *      * @return 图案名称
   */
  patternName(): string;
  /**
   * * @brief 设置图案缩放因子
   *      * @param scale 缩放因子
   */
  setRawPatternScale(scale: number): void;
  /**
   * * @brief 获取图案缩放因子
   *      * @return 图案缩放因子
   */
  patternScale(): number;
  /**
   * * @brief 设置图案原点
   *      * @param point 原点坐标
   */
  setOriginPoint(point: mxPoint): void;
  /**
   * * @brief 获取图案原点
   *      * @return 图案原点坐标
   */
  originPoint(): mxPoint;
  /**
   * * @brief 设置图案角度
   *      * @param angle 角度
   */
  setPatternAngle(angle: number): void;
  /**
   * * @brief 获取图案角度
   *      * @return 图案角度
   */
  getPatternAngle(): number;
  /**
   * * @brief 获取形状的环集合
   *      * @return 环形状集合
   */
  getLoops(): mxShapes;
  setPatternScale(scale: number): void;
  PatternName(): string;
  checkDenstiy(pattern: mxPattern | null): boolean;
  setHatchPattern(pattern: mxPattern | null): void;
  getPattern(): mxPattern | null;
  /**
   * * @brief 设置图案类型.
   *      * @param type 图案类型
   */
  setPatternType(type: HatchPatternType): void;
  /**
   * * @brief 获取图案类型.
   *      * @return 图案类型
   */
  getPatternType(): HatchPatternType;
}

export interface mxPatternLine extends mxIObject {
  clone(): mxPatternLine | null;
  /**
   * * @brief 从另一个 mxPatternLine 对象复制属性
   *      * @param pattern_line 源对象
   */
  cloneFrom(pattern_line: mxPatternLine | null): void;
  /**
   * * @brief 设置线条的角度。
   *      * @param angle 角度值
   */
  setAngle(angle: number): void;
  /**
   * * @brief 获取线条的角度。
   *      * @return 返回线条的角度
   */
  angle(): number;
  /**
   * * @brief 设置线条的基点。
   *      * @param point 线条的基点
   */
  setBasePoint(point: mxPoint): void;
  /**
   * * @brief 获取线条的基点。
   *      * @return 返回线条的基点
   */
  basePoint(): mxPoint;
  /**
   * * @brief 设置线条的偏移量。
   *      * @param offset_point 偏移量
   */
  setOffset(offset_point: mxPoint): void;
  /**
   * * @brief 获取线条的偏移量。
   *      * @return 返回线条的偏移量
   */
  offset(): mxPoint;
  /**
   * * @brief 添加虚线部分。
   *      * @param dash 虚线长度
   */
  addDash(dash: number): void;
  /**
   * * @brief 设置所有虚线部分。
   *      * @param dashs 虚线长度集合
   */
  setDashs(dashs: DoubleList): void;
  hasDashs(): boolean;
  /**
   * * @brief 获取所有虚线部分。
   *      * @return 返回虚线长度集合
   */
  getDashs(): DoubleList;
  setDashScale(scale: number): void;
  /**
   * * @brief 旋转线条。
   *      * @param angle 旋转角度
   */
  rotate(angle: number): void;
  /**
   * * @brief 缩放线条。
   *      * @param f 缩放因子
   */
  scale(f: number): void;
  /**
   * * @brief 计算线条的长度。
   *      * @return 返回线条长度
   */
  getLength(): number;
  /**
   * * @brief 判断线条是否有点。
   *      * @return 如果有点，返回 true；否则返回 false。
   */
  hasDots(): boolean;
}

export interface mxPattern extends mxIObject {
  get name(): string;
  set name(value: EmbindString);
  get desc(): string;
  set desc(value: EmbindString);
  /**
   * * @brief 克隆当前 mxPattern 对象。
   *      * @return 返回克隆的 mxPattern 对象
   */
  clone(): mxPattern | null;
  /**
   * * @brief 从另一个 mxPattern 对象复制属性
   *      * @param pattern 源对象
   */
  cloneFrom(pattern: mxPattern | null): void;
  /**
   * * @brief 添加一条线条到图案中。
   *      * @param line 要添加的线条
   */
  addPatternLine(line: mxPatternLine | null): void;
  /**
   * * @brief 判断图案是否有点。
   *      * @return 如果有点，返回 true；否则返回 false。
   */
  hasDots(): boolean;
  /**
   * * @brief 缩放图案。
   *      * @param scale 缩放因子
   */
  scale(scale: number): void;
  /**
   * * @brief 旋转图案。
   *      * @param angle 旋转角度
   */
  rotate(angle: number): void;
}

export interface mxGraphCallback extends ClassHandle {
  redraw(draw_type: number): void;
  setGraphFocus(): void;
}

export interface SwigDirector_mxGraphCallback extends mxGraphCallback {
  notifyOnDestruction(): void;
}

export interface mxApplicationCallback extends ClassHandle {
  showMessage(message: EmbindString): void;
  setCommandPrompt(prompt: EmbindString): void;
  resetPrompt(): void;
  resume(): void;
  yeild(): void;
}

export interface SwigDirector_mxApplicationCallback extends mxApplicationCallback {
  notifyOnDestruction(): void;
}

export interface mxApplication extends mxEventSource {
  setCallback(callback: mxApplicationCallback | null): void;
  callback(): mxApplicationCallback | null;
  showMessage(message: EmbindString): void;
  setCommandPrompt(prompt: EmbindString): void;
  resume(): void;
  yeild(): void;
  initFonts(font_data: EmbindString): void;
  currentMouseEvent(): mxMouseEvent | null;
  setCurrentMouseEvent(event: mxMouseEvent | null): void;
}

export interface mxCadMap extends mxEventSource {
  bindCanvas(canvas: EmbindString, width: number, height: number): Promise<void>;
  resize(width: number, height: number): void;
  regen(): void;
  /** * @brief  设置视口矩阵偏移值; */
  setTranslate(offset: mxPoint): void;
  /** * @brief  获取视口矩阵偏移值; */
  getTranslate(): mxPoint;
  viewScale(): number;
  setViewScale(point: mxPoint, scale: number): void;
  getRotationAngle(): number;
  setRotationAngle(angle: number): void;
  setViewTransform(translateX: number, translateY: number, scale: number, rotationAngle: number): void;
  loadDwgBuffer(data1: bigint, size: number): void;
  loadDwgFileBuffer(data1: bigint, size: number): boolean;
  /**
   * * @brief 通知 DWG 加载完成（触发 MAP_DWG_LOADED 事件）
   * 	 * @param success 是否加载成功
   * 	 * @param filePath 源文件路径（缓冲区加载时可留空）
   */
  notifyDwgLoaded(success: boolean, filePath: EmbindString): void;
  /**
   * * @brief 通知 DWG 加载完成（触发 MAP_DWG_LOADED 事件）
   * 	 * @param success 是否加载成功
   * 	 * @param filePath 源文件路径（缓冲区加载时可留空）
   */
  notifyDwgLoaded(success: boolean): void;
  /**
   * * @brief 导出cad数据为 webcad 格式
   * 	 * 与 loadDwgBuffer 对应，将当前 database 序列化为 ByteArray
   * 	 * @return 序列化后的 webcad 数据，可用于上传后端导出 DWG
   */
  frame(): void;
  showMessage(message: EmbindString): void;
  clearOverlayShapes(): void;
  addOverlayShape(shape: mxIShape | null): void;
  removeOverlayShape(shape: mxIShape | null): void;
  removeOverlayShapes(shape: mxShapes): void;
  /** 所有数据的范围 */
  shapesExtents(): mxRect;
  snapPoint(map_pos: mxPoint): mxPoint;
  database(): mxDwgDatabase | null;
  windowSize(): mxSizeF;
  /** 屏幕坐标转地图坐标 */
  toMapPoint(screen_pos: mxPoint): mxPoint;
  /** 地图坐标转屏幕坐标 */
  toScreenPoint(map_pos: mxPoint): mxPoint;
  /** 最近一次鼠标移动对应的地图坐标（与 TypeScript CadMap.movingPos 用途一致） */
  lastMouseMapPosition(): mxPoint;
  selectEntites(rect: mxRect, callback: mxISelectionCallback | null): mxShapes;
  selectEntity(map_pos: mxPoint, callback: mxISelectionCallback | null): mxShapes;
  saveDwgBuffer(): any;
  getSelectedEntities(): mxShapes;
  clearSelection(): void;
  /** * @brief 清空当前图中的实体与临时覆盖对象，并清除选择状态。 */
  clear(): void;
  /**
   * <summary>
   *  获取视口范围的地理范围;
   *  </summary>
   *  <returns></returns>
   */
  viewExtents(): mxRect;
  addEntity(shape: mxIShape | null): void;
  addEntities(shapes: mxShapes): void;
  updateEntities(current_ent: mxIShape | null, old_shape: mxIShape | null): void;
  removeEntities(shapes: mxShapes): void;
  addSelectedEntites(shapes: mxShapes): void;
  beginMacro(): void;
  endMacro(): void;
  setBackgroundColor(color: mxColor): void;
  backgroundColor(): mxColor;
  /** 显示或隐藏工作平面格栅 */
  setGridVisible(visible: boolean): void;
  /** 返回当前格栅是否可见 */
  isGridVisible(): boolean;
  /**
   * * @brief 设置视口缩放比例的上下限
   * 	 * @param minScale 最小缩放比例（对应 viewScale() 返回值），传 0 表示不限制
   * 	 * @param maxScale 最大缩放比例（对应 viewScale() 返回值），传 0 表示不限制
   */
  setScaleLimits(minScale: number, maxScale: number): void;
  /** 获取最小缩放比例限制，0 表示无限制 */
  minScale(): number;
  /** 获取最大缩放比例限制，0 表示无限制 */
  maxScale(): number;
  /** 设置当前激活图层名（新建实体等默认使用的图层） */
  setActiveLayerName(layerName: EmbindString): void;
  /** 获取当前激活图层名 */
  activeLayerName(): string;
  /**
   * * 获取当前激活图层对应的 mxLayer。
   * 	 * 若激活图层名在库中不存在，则返回 0 层（与 Impl::activeLayer 一致）。
   */
  activeLayer(): mxLayer | null;
  renderSingleGeometry(shape: mxIShape | null): void;
  renderToImage(): mxImage;
  /**
   * * @brief 离屏渲染指定图元集合到图像（独立于当前视图矩阵）
   * 	 * @param image 目标图像
   * 	 * @param shapes 仅渲染该集合中的图元
   * 	 * @param translateX 截图视图平移X
   * 	 * @param translateY 截图视图平移Y
   * 	 * @param scale 截图视图缩放
   * 	 * @return 是否渲染成功
   */
  renderToImageByShapes(image: mxImage | null, shapes: mxShapes, bounds: mxRect, marginRatio: number): boolean;
  zoomToRect(rect: mxRect): void;
  /**
   * * @brief 设置当前布局索引
   * 	 * @param index -1 表示模型空间，>=0 表示 layoutSpaces()[index]
   * 	 * @return 是否切换成功
   */
  setCurrentLayoutIndex(index: number): boolean;
  /** 获取当前布局索引，-1 表示模型空间 */
  currentLayoutIndex(): number;
  /** 切换到模型空间 */
  switchToModelSpace(): boolean;
  /** 切换到指定布局 */
  switchToLayout(index: number): boolean;
  /**
   * <summary>
   *  事件处理;
   *  </summary>
   *  <param name="event"></param>
   */
  onMouseMove(event: mxMouseEvent | null): void;
  onMouseDown(event: mxMouseEvent | null): void;
  onMouseUp(event: mxMouseEvent | null): void;
  onMouseDoubleClick(event: mxMouseEvent | null): void;
  onWheel(event: mxWheelEvent | null): void;
  onKey(event: mxKeyEvent | null): void;
  planeGrid(): WorkPlaneGrid | null;
}

export interface mxDynamicInputFieldDesc extends ClassHandle {
  get id(): string;
  set id(value: EmbindString);
  dimstart: mxPoint;
  dimend: mxPoint;
  value: number;
  visible: boolean;
  editable: boolean;
  taborder: number;
  get suffix(): string;
  set suffix(value: EmbindString);
  usealigneddimension: boolean;
  dimoutward: mxPoint;
  kind: DynamicInputFieldKind;
}

export interface mxDynamicInputFieldDescList extends ClassHandle {
  push_back(_0: mxDynamicInputFieldDesc): void;
  size(): number;
  set(_0: number, _1: mxDynamicInputFieldDesc): boolean;
  get(_0: number): mxDynamicInputFieldDesc;
  resize(_0: number): void;
}

export interface CommandFlags extends ClassHandle {
  toInt(): number;
  testFlag(f: CommandFlag): boolean;
  hasFlag(f: CommandFlag): boolean;
}

export interface mxCommand extends mxIObject {
  commandName(): string;
  setCommandName(command_name: EmbindString): void;
  setCommandFlags(command_flags: CommandFlags): void;
  getCommandFlags(): CommandFlags;
  setDesc(desc: EmbindString): void;
  desc(): string;
  execute(graph: mxCadMap | null, variant: mxVariant): void;
}

export interface SwigDirector_mxCommand extends mxCommand {
  notifyOnDestruction(): void;
}

export interface mxCommandCallback extends mxIObject {
  mousemove(event1: mxInputEvent | null): void;
}

export interface ResultValue extends ClassHandle {
  value(): mxVariant;
  status(): CommandStatus;
}

export interface mxCommandKeywordOption extends ClassHandle {
  label(): string;
  key(): string;
}

export interface mxCommandKeywordOptions extends ClassHandle {
  push_back(_0: mxCommandKeywordOption): void;
  size(): number;
  set(_0: number, _1: mxCommandKeywordOption): boolean;
  get(_0: number): mxCommandKeywordOption;
  resize(_0: number): void;
}

export interface mxCommandDesc extends ClassHandle {
  resetCurrentStep(): void;
  reset(): void;
  setCommand(command: mxCommand | null): void;
  command(): mxCommand | null;
  setCallbak(callback: mxCommandCallback | null): void;
  setMap(graph: mxCadMap | null): void;
  map(): mxCadMap | null;
  callback(): mxCommandCallback | null;
  setBasePoint(base_point: mxPoint): void;
  basePoint(): mxPoint;
  setCommandTip(tip: EmbindString): void;
  commandTip(): string;
  setAttributes(attributes: DVariantMap): void;
  attributes(): DVariantMap;
  setCommandParamList(param_list: DVariantList): void;
  commandParamList(): DVariantList;
  hasCustomDynamicInputFields(): boolean;
  isDynamicInputStepEnabled(): boolean;
  setDynamicInputFields(fields: mxDynamicInputFieldDescList): void;
  dynamicInputFields(): mxDynamicInputFieldDescList;
  clearDynamicInputFields(): void;
  showDynamicInputAngle(): boolean;
  isValid(): boolean;
  initKeys(str: EmbindString): StringList;
  hasKeyWord(str: EmbindString): boolean;
  commandFlag(): CommandFlag;
  setInputType(input_type: InputType): void;
  inputType(): InputType;
  setDynamicInputStepMode(mode: DynamicInputStepMode): void;
  dynamicInputStepMode(): DynamicInputStepMode;
}

export interface mxCommandFactory extends mxEventSource {
  registerCommand(command_name: EmbindString, jsfun: any, desc: EmbindString, command_flags: CommandFlags): void;
  registerCommand(command_name: EmbindString, jsfun: any, desc: EmbindString): void;
  registerCommand(command_name: EmbindString, jsfun: any): void;
  execCommand(command_name: EmbindString, graph: mxCadMap | null, attributes: mxVariant): Promise<void>;
  execPendingKeyCommand(): Promise<void>;
  removeCommand(command_name: EmbindString): void;
  findCommand(command_name: EmbindString): mxCommand | null;
  commmands(): mxCommands;
  /** 当前交互步是否启用对象捕捉（选择输入步返回 false） */
  isInputSnapEnabled(): boolean;
  getPoint(tool_tip: EmbindString, callback: any, pre_point: mxPoint): void;
  getPoint(tool_tip: EmbindString, callback: any): void;
  getPoint(tool_tip: EmbindString): void;
  getDistance(tool_tip: EmbindString, callback: any, pre_point: mxPoint): void;
  getDistance(tool_tip: EmbindString, callback: any): void;
  getDistance(tool_tip: EmbindString): void;
  getString(tool_tip: EmbindString, callback: any): void;
  getString(tool_tip: EmbindString): void;
  getInt(tool_tip: EmbindString, callback: any): void;
  getInt(tool_tip: EmbindString): void;
  getDouble(tool_tip: EmbindString, callback: any): void;
  getDouble(tool_tip: EmbindString): void;
  go(): Promise<ResultValue>;
  putString(str: EmbindString): void;
  putPoint(point: mxPoint): boolean;
  setCommandPrompt(prompt: EmbindString): void;
  /** 命令 mousemove 回调中更新当前步动态输入字段（优先于默认极坐标模板） */
  setDynamicInputFields(fields: mxDynamicInputFieldDescList): void;
  dynamicInputFields(): mxDynamicInputFieldDescList;
  clearDynamicInputFields(): void;
  resolveDynamicInputFields(map: mxCadMap | null): mxDynamicInputFieldDescList;
  currentCommand(): mxCommandDesc | null;
  /** 最近一次可重复执行的命令名（与 commandHistory().mostRecent() 相同） */
  lastExecutedCommandName(): string;
  setCurrentValue(current_value: ResultValue): void;
  mousemove(map: mxCadMap | null, event: mxMouseEvent | null): boolean;
  keyEvent(event: mxKeyEvent | null, map: mxCadMap | null): boolean;
  lastPostion(): mxPoint;
  setLastPostion(point: mxPoint): void;
  resume(): void;
  yeild(): Promise<void>;
  currentCommandFlag(): CommandFlag;
  /** 设置下一步 getPoint/getDistance 的动态输入模式，调用后由下一次交互消耗并恢复为 Default */
  setDynamicInputStepMode(mode: DynamicInputStepMode): void;
}

export interface SnapModes extends ClassHandle {
  toInt(): number;
  testFlag(f: SnapMode): boolean;
  hasFlag(f: SnapMode): boolean;
}

export interface mxSnapSettings extends ClassHandle {
  snapenable: boolean;
  orthogonalenable: boolean;
  ispolaraxisenable: boolean;
  isrelativepolaraxis: boolean;
  isfixedangle: boolean;
  angleincrement: number;
  snapsize: number;
  iscapturereferenceline: boolean;
  getModes(): number;
  setModes(mode: number): void;
  setFixedAngles(angles: IntList): void;
  fixedAngles(): IntList;
  setFlag(snap_mode: SnapMode, is_on: boolean): void;
  /**
   * * @brief 检查指定的捕捉模式是否已开启
   *      * @param snap_mode 要检查的捕捉模式
   *      * @return 如果该模式已开启返回true，否则返回false
   */
  isFlagOn(snap_mode: SnapMode): boolean;
}

export interface mxSnapPoint extends mxPoint {
  setVectorAngle1(angle: number): void;
  vectorAngle1(): number;
  hasAngle1(): boolean;
}

export interface mxSnapAuto extends mxIObject {
  /**
   * * @brief 执行捕捉操作
   *    * @param snap_pos 捕捉点的坐标
   *    * @param snap_mode 捕捉模式，默认为0
   *    * @return 捕捉后的坐标点
   */
  snap(snap_pos: mxPoint, show_snap_graphics: boolean, snap_mode: number): mxPoint;
  /**
   * * @brief 执行捕捉操作
   *    * @param snap_pos 捕捉点的坐标
   *    * @param snap_mode 捕捉模式，默认为0
   *    * @return 捕捉后的坐标点
   */
  snap(snap_pos: mxPoint, show_snap_graphics: boolean): mxPoint;
  /**
   * * @brief 设置当前图元，主要是在做绘制时的自相交处理;
   *      * @param shape 当前绘制的形状对象
   */
  setGeometry(shape: mxIShape | null): void;
  reset(): void;
  clearFlagPoints(): void;
}

export interface WorkPlaneGrid extends mxIObject {
  enabled(): boolean;
  setEnabled(value: boolean): void;
  snapEnabled(): boolean;
  setSnapEnabled(value: boolean): void;
  autoAdjustEnabled(): boolean;
  setAutoAdjustEnabled(value: boolean): void;
  setSpacing(major: number, minor: number): void;
  getMajorSpacing(): number;
  getMinorSpacing(): number;
  setMinSpacing(minMajor: number, minMinor: number): void;
  setMinorSpacingRatio(ratio: number): void;
  getMinMajorSpacing(): number;
  getMinMinorSpacing(): number;
  setTargetScreenSpacing(pixels: number): void;
  getTargetScreenSpacing(): number;
  setColors(majorColor: number, minorColor: number): void;
  autoAdjustGridSpacing(): void;
  snapToGrid(point: mxPoint, snappedPoint: mxPoint): boolean;
  updateGrid(): void;
  updateGridThrottled(): void;
  forceUpdate(): void;
}

export interface JsModule extends ClassHandle {
}

export interface InitializationValue<T extends number> {
  value: T;
}
export type Initialization = InitializationValue<0>;

export interface CaseSensitivityValue<T extends number> {
  value: T;
}
export type CaseSensitivity = CaseSensitivityValue<0>|CaseSensitivityValue<1>;

export interface TypeValue<T extends number> {
  value: T;
}
export type Type = TypeValue<1>|TypeValue<2>|TypeValue<3>|TypeValue<4>|TypeValue<5>|TypeValue<6>|TypeValue<7>|TypeValue<8>|TypeValue<9>|TypeValue<10>|TypeValue<11>|TypeValue<12>|TypeValue<14>|TypeValue<15>|TypeValue<16>|TypeValue<25>|TypeValue<26>|TypeValue<30>|TypeValue<31>|TypeValue<32>|TypeValue<33>|TypeValue<35>|TypeValue<36>|TypeValue<37>|TypeValue<38>|TypeValue<40>|TypeValue<67>|TypeValue<68>|TypeValue<0>|TypeValue<1024>;

export interface AspectRatioModeValue<T extends number> {
  value: T;
}
export type AspectRatioMode = AspectRatioModeValue<0>|AspectRatioModeValue<1>|AspectRatioModeValue<2>;

export interface ColorMethodValue<T extends number> {
  value: T;
}
export type ColorMethod = ColorMethodValue<0>|ColorMethodValue<1>|ColorMethodValue<2>|ColorMethodValue<3>|ColorMethodValue<4>;

export interface transparencyMethodValue<T extends number> {
  value: T;
}
export type transparencyMethod = transparencyMethodValue<0>|transparencyMethodValue<1>|transparencyMethodValue<2>|transparencyMethodValue<3>;

export interface PointFlagValue<T extends number> {
  value: T;
}
export type PointFlag = PointFlagValue<-1>|PointFlagValue<0>|PointFlagValue<1>|PointFlagValue<2>|PointFlagValue<4>|PointFlagValue<8>|PointFlagValue<16>|PointFlagValue<32>;

export interface ImageFormatValue<T extends number> {
  value: T;
}
export type ImageFormat = ImageFormatValue<0>|ImageFormatValue<1>|ImageFormatValue<2>|ImageFormatValue<3>|ImageFormatValue<4>|ImageFormatValue<5>|ImageFormatValue<6>|ImageFormatValue<7>|ImageFormatValue<8>|ImageFormatValue<9>|ImageFormatValue<10>|ImageFormatValue<11>|ImageFormatValue<12>|ImageFormatValue<13>|ImageFormatValue<14>|ImageFormatValue<15>|ImageFormatValue<16>|ImageFormatValue<17>|ImageFormatValue<18>|ImageFormatValue<19>|ImageFormatValue<20>|ImageFormatValue<21>|ImageFormatValue<22>|ImageFormatValue<23>|ImageFormatValue<24>|ImageFormatValue<25>;

export interface mxCursorTypeValue<T extends number> {
  value: T;
}
export type mxCursorType = mxCursorTypeValue<0>|mxCursorTypeValue<1>|mxCursorTypeValue<2>|mxCursorTypeValue<3>|mxCursorTypeValue<4>|mxCursorTypeValue<5>|mxCursorTypeValue<6>|mxCursorTypeValue<7>|mxCursorTypeValue<8>|mxCursorTypeValue<9>;

export interface StrokeTypeValue<T extends number> {
  value: T;
}
export type StrokeType = StrokeTypeValue<0>|StrokeTypeValue<1>;

export interface StoreTypeValue<T extends number> {
  value: T;
}
export type StoreType = StoreTypeValue<0>|StoreTypeValue<1>|StoreTypeValue<2>;

export interface DwgVersionValue<T extends number> {
  value: T;
}
export type DwgVersion = DwgVersionValue<0>|DwgVersionValue<1>|DwgVersionValue<2>|DwgVersionValue<3>|DwgVersionValue<4>|DwgVersionValue<5>;

export interface DwgSaveTypeValue<T extends number> {
  value: T;
}
export type DwgSaveType = DwgSaveTypeValue<0>|DwgSaveTypeValue<1>;

export interface UnitsValueValue<T extends number> {
  value: T;
}
export type UnitsValue = UnitsValueValue<0>|UnitsValueValue<1>|UnitsValueValue<2>|UnitsValueValue<3>|UnitsValueValue<4>|UnitsValueValue<5>|UnitsValueValue<6>|UnitsValueValue<7>|UnitsValueValue<8>|UnitsValueValue<9>|UnitsValueValue<10>|UnitsValueValue<11>|UnitsValueValue<12>|UnitsValueValue<13>|UnitsValueValue<14>|UnitsValueValue<15>|UnitsValueValue<16>|UnitsValueValue<17>|UnitsValueValue<18>|UnitsValueValue<19>|UnitsValueValue<20>|UnitsValueValue<21>|UnitsValueValue<22>|UnitsValueValue<23>|UnitsValueValue<24>|UnitsValueValue<24>;

export interface KeyboardModifierValue<T extends number> {
  value: T;
}
export type KeyboardModifier = KeyboardModifierValue<0>|KeyboardModifierValue<33554432>|KeyboardModifierValue<67108864>|KeyboardModifierValue<134217728>|KeyboardModifierValue<268435456>|KeyboardModifierValue<536870912>|KeyboardModifierValue<1073741824>;

export interface MouseButtonValue<T extends number> {
  value: T;
}
export type MouseButton = MouseButtonValue<0>|MouseButtonValue<134217727>|MouseButtonValue<1>|MouseButtonValue<2>|MouseButtonValue<4>|MouseButtonValue<4>|MouseButtonValue<8>|MouseButtonValue<8>|MouseButtonValue<8>|MouseButtonValue<16>|MouseButtonValue<16>|MouseButtonValue<16>|MouseButtonValue<32>|MouseButtonValue<32>|MouseButtonValue<64>|MouseButtonValue<128>|MouseButtonValue<256>|MouseButtonValue<512>|MouseButtonValue<1024>|MouseButtonValue<2048>|MouseButtonValue<4096>|MouseButtonValue<8192>|MouseButtonValue<16384>|MouseButtonValue<32768>|MouseButtonValue<65536>|MouseButtonValue<131072>|MouseButtonValue<262144>|MouseButtonValue<524288>|MouseButtonValue<1048576>|MouseButtonValue<2097152>|MouseButtonValue<4194304>|MouseButtonValue<8388608>|MouseButtonValue<16777216>|MouseButtonValue<33554432>|MouseButtonValue<67108864>;

export interface EventTypeValue<T extends number> {
  value: T;
}
export type EventType = EventTypeValue<0>|EventTypeValue<1>|EventTypeValue<2>|EventTypeValue<3>|EventTypeValue<4>|EventTypeValue<5>|EventTypeValue<6>|EventTypeValue<7>|EventTypeValue<8>|EventTypeValue<9>|EventTypeValue<23>|EventTypeValue<10>|EventTypeValue<11>|EventTypeValue<12>|EventTypeValue<13>|EventTypeValue<14>|EventTypeValue<15>|EventTypeValue<16>|EventTypeValue<17>|EventTypeValue<18>|EventTypeValue<19>|EventTypeValue<31>|EventTypeValue<194>|EventTypeValue<195>|EventTypeValue<196>|EventTypeValue<197>|EventTypeValue<198>|EventTypeValue<1024>;

export interface OrientationValue<T extends number> {
  value: T;
}
export type Orientation = OrientationValue<1>|OrientationValue<2>;

export interface ScrollPhaseValue<T extends number> {
  value: T;
}
export type ScrollPhase = ScrollPhaseValue<1>|ScrollPhaseValue<2>|ScrollPhaseValue<3>;

export interface FocusReasonValue<T extends number> {
  value: T;
}
export type FocusReason = FocusReasonValue<0>|FocusReasonValue<1>|FocusReasonValue<2>|FocusReasonValue<3>|FocusReasonValue<4>|FocusReasonValue<5>|FocusReasonValue<6>|FocusReasonValue<7>;

export interface KeyValue<T extends number> {
  value: T;
}
export type Key = KeyValue<16777216>|KeyValue<16777217>|KeyValue<16777218>|KeyValue<16777219>|KeyValue<16777220>|KeyValue<16777221>|KeyValue<16777222>|KeyValue<16777223>|KeyValue<16777224>|KeyValue<16777225>|KeyValue<16777226>|KeyValue<16777227>|KeyValue<16777232>|KeyValue<16777233>|KeyValue<16777234>|KeyValue<16777235>|KeyValue<16777236>|KeyValue<16777237>|KeyValue<16777238>|KeyValue<16777239>|KeyValue<16777248>|KeyValue<16777249>|KeyValue<16777250>|KeyValue<16777251>|KeyValue<16781571>|KeyValue<16777252>|KeyValue<16777253>|KeyValue<16777254>|KeyValue<16777264>|KeyValue<16777265>|KeyValue<16777266>|KeyValue<16777267>|KeyValue<16777268>|KeyValue<16777269>|KeyValue<16777270>|KeyValue<16777271>|KeyValue<16777272>|KeyValue<16777273>|KeyValue<16777274>|KeyValue<16777275>|KeyValue<16777276>|KeyValue<16777277>|KeyValue<16777278>|KeyValue<16777279>|KeyValue<16777280>|KeyValue<16777281>|KeyValue<16777282>|KeyValue<16777283>|KeyValue<16777284>|KeyValue<16777285>|KeyValue<16777286>|KeyValue<16777287>|KeyValue<16777288>|KeyValue<16777289>|KeyValue<16777290>|KeyValue<16777291>|KeyValue<16777292>|KeyValue<16777293>|KeyValue<16777294>|KeyValue<16777295>|KeyValue<16777296>|KeyValue<16777297>|KeyValue<16777298>|KeyValue<16777299>|KeyValue<16777300>|KeyValue<16777301>|KeyValue<16777302>|KeyValue<16777303>|KeyValue<16777304>|KeyValue<16777305>|KeyValue<16777312>|KeyValue<32>|KeyValue<32>|KeyValue<33>|KeyValue<34>|KeyValue<35>|KeyValue<36>|KeyValue<37>|KeyValue<38>|KeyValue<39>|KeyValue<40>|KeyValue<41>|KeyValue<42>|KeyValue<43>|KeyValue<44>|KeyValue<45>|KeyValue<46>|KeyValue<47>|KeyValue<48>|KeyValue<49>|KeyValue<50>|KeyValue<51>|KeyValue<52>|KeyValue<53>|KeyValue<54>|KeyValue<55>|KeyValue<56>|KeyValue<57>|KeyValue<58>|KeyValue<59>|KeyValue<60>|KeyValue<61>|KeyValue<62>|KeyValue<63>|KeyValue<64>|KeyValue<65>|KeyValue<66>|KeyValue<67>|KeyValue<68>|KeyValue<69>|KeyValue<70>|KeyValue<71>|KeyValue<72>|KeyValue<73>|KeyValue<74>|KeyValue<75>|KeyValue<76>|KeyValue<77>|KeyValue<78>|KeyValue<79>|KeyValue<80>|KeyValue<81>|KeyValue<82>|KeyValue<83>|KeyValue<84>|KeyValue<85>|KeyValue<86>|KeyValue<87>|KeyValue<88>|KeyValue<89>|KeyValue<90>|KeyValue<91>|KeyValue<92>|KeyValue<93>|KeyValue<94>|KeyValue<95>|KeyValue<96>|KeyValue<123>|KeyValue<124>|KeyValue<125>|KeyValue<126>|KeyValue<160>|KeyValue<161>|KeyValue<162>|KeyValue<163>|KeyValue<164>|KeyValue<165>|KeyValue<166>|KeyValue<167>|KeyValue<168>|KeyValue<169>|KeyValue<170>|KeyValue<171>|KeyValue<172>|KeyValue<173>|KeyValue<174>|KeyValue<175>|KeyValue<176>|KeyValue<177>|KeyValue<178>|KeyValue<179>|KeyValue<180>|KeyValue<181>|KeyValue<182>|KeyValue<183>|KeyValue<184>|KeyValue<185>|KeyValue<186>|KeyValue<187>|KeyValue<188>|KeyValue<189>|KeyValue<190>|KeyValue<191>|KeyValue<192>|KeyValue<193>|KeyValue<194>|KeyValue<195>|KeyValue<196>|KeyValue<197>|KeyValue<198>|KeyValue<199>|KeyValue<200>|KeyValue<201>|KeyValue<202>|KeyValue<203>|KeyValue<204>|KeyValue<205>|KeyValue<206>|KeyValue<207>|KeyValue<208>|KeyValue<209>|KeyValue<210>|KeyValue<211>|KeyValue<212>|KeyValue<213>|KeyValue<214>|KeyValue<215>|KeyValue<216>|KeyValue<217>|KeyValue<218>|KeyValue<219>|KeyValue<220>|KeyValue<221>|KeyValue<222>|KeyValue<223>|KeyValue<247>|KeyValue<255>|KeyValue<16781600>|KeyValue<16781623>|KeyValue<16781628>|KeyValue<16781629>|KeyValue<16781630>|KeyValue<16781694>|KeyValue<16781601>|KeyValue<16781602>|KeyValue<16781603>|KeyValue<16781604>|KeyValue<16781605>|KeyValue<16781606>|KeyValue<16781607>|KeyValue<16781608>|KeyValue<16781609>|KeyValue<16781610>|KeyValue<16781611>|KeyValue<16781612>|KeyValue<16781613>|KeyValue<16781614>|KeyValue<16781615>|KeyValue<16781616>|KeyValue<16781617>|KeyValue<16781618>|KeyValue<16781619>|KeyValue<16781620>|KeyValue<16781621>|KeyValue<16781622>|KeyValue<16781624>|KeyValue<16781625>|KeyValue<16781626>|KeyValue<16781627>|KeyValue<16781631>|KeyValue<16781904>|KeyValue<16781905>|KeyValue<16781906>|KeyValue<16781907>|KeyValue<16781908>|KeyValue<16781909>|KeyValue<16781910>|KeyValue<16781911>|KeyValue<16781912>|KeyValue<16781913>|KeyValue<16781914>|KeyValue<16781915>|KeyValue<16781916>|KeyValue<16781917>|KeyValue<16781918>|KeyValue<16781919>|KeyValue<16781920>|KeyValue<16781921>|KeyValue<16781922>|KeyValue<16777313>|KeyValue<16777314>|KeyValue<16777315>|KeyValue<16777316>|KeyValue<16777328>|KeyValue<16777329>|KeyValue<16777330>|KeyValue<16777331>|KeyValue<16777332>|KeyValue<16777333>|KeyValue<16777334>|KeyValue<16777335>|KeyValue<16777344>|KeyValue<16777345>|KeyValue<16777346>|KeyValue<16777347>|KeyValue<16777348>|KeyValue<16777349>|KeyValue<16777350>|KeyValue<16777360>|KeyValue<16777361>|KeyValue<16777362>|KeyValue<16777363>|KeyValue<16777364>|KeyValue<16777376>|KeyValue<16777377>|KeyValue<16777378>|KeyValue<16777379>|KeyValue<16777380>|KeyValue<16777381>|KeyValue<16777382>|KeyValue<16777383>|KeyValue<16777384>|KeyValue<16777385>|KeyValue<16777386>|KeyValue<16777387>|KeyValue<16777388>|KeyValue<16777389>|KeyValue<16777390>|KeyValue<16777391>|KeyValue<16777392>|KeyValue<16777393>|KeyValue<16777486>|KeyValue<16777487>|KeyValue<16777394>|KeyValue<16777395>|KeyValue<16777396>|KeyValue<16777397>|KeyValue<16777398>|KeyValue<16777399>|KeyValue<16777400>|KeyValue<16777401>|KeyValue<16777402>|KeyValue<16777403>|KeyValue<16777404>|KeyValue<16777405>|KeyValue<16777406>|KeyValue<16777407>|KeyValue<16777408>|KeyValue<16777409>|KeyValue<16777410>|KeyValue<16777411>|KeyValue<16777412>|KeyValue<16777413>|KeyValue<16777414>|KeyValue<16777415>|KeyValue<16777416>|KeyValue<16777417>|KeyValue<16777418>|KeyValue<16777419>|KeyValue<16777420>|KeyValue<16777421>|KeyValue<16777422>|KeyValue<16777423>|KeyValue<16777424>|KeyValue<16777425>|KeyValue<16777426>|KeyValue<16777427>|KeyValue<16777428>|KeyValue<16777429>|KeyValue<16777430>|KeyValue<16777431>|KeyValue<16777432>|KeyValue<16777433>|KeyValue<16777434>|KeyValue<16777435>|KeyValue<16777436>|KeyValue<16777437>|KeyValue<16777438>|KeyValue<16777439>|KeyValue<16777440>|KeyValue<16777441>|KeyValue<16777442>|KeyValue<16777443>|KeyValue<16777444>|KeyValue<16777445>|KeyValue<16777446>|KeyValue<16777447>|KeyValue<16777448>|KeyValue<16777449>|KeyValue<16777450>|KeyValue<16777451>|KeyValue<16777452>|KeyValue<16777453>|KeyValue<16777454>|KeyValue<16777455>|KeyValue<16777456>|KeyValue<16777457>|KeyValue<16777458>|KeyValue<16777459>|KeyValue<16777460>|KeyValue<16777461>|KeyValue<16777462>|KeyValue<16777463>|KeyValue<16777464>|KeyValue<16777465>|KeyValue<16777466>|KeyValue<16777467>|KeyValue<16777468>|KeyValue<16777469>|KeyValue<16777470>|KeyValue<16777471>|KeyValue<16777472>|KeyValue<16777473>|KeyValue<16777474>|KeyValue<16777475>|KeyValue<16777476>|KeyValue<16777477>|KeyValue<16777478>|KeyValue<16777479>|KeyValue<16777480>|KeyValue<16777481>|KeyValue<16777482>|KeyValue<16777483>|KeyValue<16777484>|KeyValue<16777485>|KeyValue<16777488>|KeyValue<16777489>|KeyValue<16777490>|KeyValue<16777491>|KeyValue<16777492>|KeyValue<16777493>|KeyValue<16777494>|KeyValue<16777495>|KeyValue<16777496>|KeyValue<16777497>|KeyValue<16842751>|KeyValue<33554431>|KeyValue<17825796>|KeyValue<17825824>|KeyValue<17825825>|KeyValue<17825792>|KeyValue<17825793>|KeyValue<17825794>|KeyValue<17825795>|KeyValue<17825798>|KeyValue<17825797>|KeyValue<16842754>|KeyValue<16842752>|KeyValue<16842753>|KeyValue<17825799>|KeyValue<17825800>|KeyValue<17825801>|KeyValue<16908291>|KeyValue<16908290>|KeyValue<16908293>|KeyValue<16908292>|KeyValue<16908294>|KeyValue<16908289>;

export interface FromValue<T extends number> {
  value: T;
}
export type From = FromValue<1>|FromValue<2>|FromValue<3>|FromValue<4>;

export interface SideValue<T extends number> {
  value: T;
}
export type Side = SideValue<0>|SideValue<1>|SideValue<2>|SideValue<3>;

export interface EndingValue<T extends number> {
  value: T;
}
export type Ending = EndingValue<0>|EndingValue<1>|EndingValue<2>;

export interface LineWeightValue<T extends number> {
  value: T;
}
export type LineWeight = LineWeightValue<0>|LineWeightValue<5>|LineWeightValue<9>|LineWeightValue<13>|LineWeightValue<15>|LineWeightValue<18>|LineWeightValue<20>|LineWeightValue<25>|LineWeightValue<30>|LineWeightValue<35>|LineWeightValue<40>|LineWeightValue<50>|LineWeightValue<53>|LineWeightValue<60>|LineWeightValue<70>|LineWeightValue<80>|LineWeightValue<90>|LineWeightValue<100>|LineWeightValue<106>|LineWeightValue<120>|LineWeightValue<140>|LineWeightValue<158>|LineWeightValue<200>|LineWeightValue<211>|LineWeightValue<-1>|LineWeightValue<-2>|LineWeightValue<-3>;

export interface ShapeTypeValue<T extends number> {
  value: T;
}
export type ShapeType = ShapeTypeValue<0>|ShapeTypeValue<1>|ShapeTypeValue<2>|ShapeTypeValue<3>|ShapeTypeValue<4>|ShapeTypeValue<5>|ShapeTypeValue<6>|ShapeTypeValue<7>|ShapeTypeValue<8>|ShapeTypeValue<9>|ShapeTypeValue<10>|ShapeTypeValue<11>|ShapeTypeValue<12>|ShapeTypeValue<13>|ShapeTypeValue<14>|ShapeTypeValue<15>|ShapeTypeValue<16>|ShapeTypeValue<17>|ShapeTypeValue<18>|ShapeTypeValue<19>|ShapeTypeValue<20>|ShapeTypeValue<21>|ShapeTypeValue<22>|ShapeTypeValue<23>|ShapeTypeValue<24>|ShapeTypeValue<25>|ShapeTypeValue<26>|ShapeTypeValue<27>|ShapeTypeValue<28>|ShapeTypeValue<29>|ShapeTypeValue<30>|ShapeTypeValue<31>|ShapeTypeValue<32>|ShapeTypeValue<1000>|ShapeTypeValue<1001>|ShapeTypeValue<1002>;

export interface AlignResultValue<T extends number> {
  value: T;
}
export type AlignResult = AlignResultValue<1>|AlignResultValue<0>|AlignResultValue<-1>;

export interface LineTypeShapeFlagsValue<T extends number> {
  value: T;
}
export type LineTypeShapeFlags = LineTypeShapeFlagsValue<0>|LineTypeShapeFlagsValue<1>|LineTypeShapeFlagsValue<2>|LineTypeShapeFlagsValue<4>;

export interface DimKeyValue<T extends number> {
  value: T;
}
export type DimKey = DimKeyValue<1>|DimKeyValue<2>|DimKeyValue<3>|DimKeyValue<4>|DimKeyValue<5>|DimKeyValue<6>|DimKeyValue<7>|DimKeyValue<8>|DimKeyValue<9>|DimKeyValue<10>|DimKeyValue<11>|DimKeyValue<12>|DimKeyValue<13>|DimKeyValue<14>|DimKeyValue<15>|DimKeyValue<16>|DimKeyValue<17>|DimKeyValue<18>|DimKeyValue<19>|DimKeyValue<20>|DimKeyValue<21>|DimKeyValue<31>|DimKeyValue<22>|DimKeyValue<23>|DimKeyValue<24>|DimKeyValue<25>|DimKeyValue<26>|DimKeyValue<27>|DimKeyValue<28>|DimKeyValue<30>|DimKeyValue<32>|DimKeyValue<33>|DimKeyValue<34>|DimKeyValue<35>|DimKeyValue<36>|DimKeyValue<37>|DimKeyValue<38>|DimKeyValue<39>|DimKeyValue<40>|DimKeyValue<41>|DimKeyValue<42>|DimKeyValue<43>|DimKeyValue<44>|DimKeyValue<45>|DimKeyValue<46>|DimKeyValue<47>|DimKeyValue<48>|DimKeyValue<49>|DimKeyValue<50>|DimKeyValue<51>|DimKeyValue<52>;

export interface SerializeOptionValue<T extends number> {
  value: T;
}
export type SerializeOption = SerializeOptionValue<1>;

export interface CommitFlagValue<T extends number> {
  value: T;
}
export type CommitFlag = CommitFlagValue<1>|CommitFlagValue<2>|CommitFlagValue<3>|CommitFlagValue<4>;

export interface TextVertModeValue<T extends number> {
  value: T;
}
export type TextVertMode = TextVertModeValue<0>|TextVertModeValue<1>|TextVertModeValue<2>|TextVertModeValue<3>;

export interface TextHorzModeValue<T extends number> {
  value: T;
}
export type TextHorzMode = TextHorzModeValue<0>|TextHorzModeValue<1>|TextHorzModeValue<2>|TextHorzModeValue<3>|TextHorzModeValue<4>|TextHorzModeValue<5>;

export interface AttachmentPointValue<T extends number> {
  value: T;
}
export type AttachmentPoint = AttachmentPointValue<1>|AttachmentPointValue<2>|AttachmentPointValue<3>|AttachmentPointValue<4>|AttachmentPointValue<5>|AttachmentPointValue<6>|AttachmentPointValue<7>|AttachmentPointValue<8>|AttachmentPointValue<9>|AttachmentPointValue<10>|AttachmentPointValue<11>|AttachmentPointValue<12>|AttachmentPointValue<13>|AttachmentPointValue<14>|AttachmentPointValue<15>|AttachmentPointValue<16>|AttachmentPointValue<17>|AttachmentPointValue<18>|AttachmentPointValue<19>|AttachmentPointValue<20>|AttachmentPointValue<21>|AttachmentPointValue<22>|AttachmentPointValue<23>|AttachmentPointValue<24>;

export interface FlowDirectionValue<T extends number> {
  value: T;
}
export type FlowDirection = FlowDirectionValue<1>|FlowDirectionValue<2>|FlowDirectionValue<3>|FlowDirectionValue<4>|FlowDirectionValue<5>;

export interface StyleFlagsValue<T extends number> {
  value: T;
}
export type StyleFlags = StyleFlagsValue<0>|StyleFlagsValue<1>|StyleFlagsValue<4>|StyleFlagsValue<16>|StyleFlagsValue<32>|StyleFlagsValue<64>;

export interface TextMirrorFlagValue<T extends number> {
  value: T;
}
export type TextMirrorFlag = TextMirrorFlagValue<0>|TextMirrorFlagValue<2>|TextMirrorFlagValue<4>;

export interface BlockRecordTypeFlagsValue<T extends number> {
  value: T;
}
export type BlockRecordTypeFlags = BlockRecordTypeFlagsValue<0>|BlockRecordTypeFlagsValue<1>|BlockRecordTypeFlagsValue<4>|BlockRecordTypeFlagsValue<8>;

export interface PolylineTypeValue<T extends number> {
  value: T;
}
export type PolylineType = PolylineTypeValue<0>|PolylineTypeValue<1>|PolylineTypeValue<2>|PolylineTypeValue<3>|PolylineTypeValue<4>;

export interface mxTableHAlignValue<T extends number> {
  value: T;
}
export type mxTableHAlign = mxTableHAlignValue<0>|mxTableHAlignValue<1>|mxTableHAlignValue<2>;

export interface mxTableVAlignValue<T extends number> {
  value: T;
}
export type mxTableVAlign = mxTableVAlignValue<0>|mxTableVAlignValue<1>|mxTableVAlignValue<2>;

export interface mxTableCellAlignmentValue<T extends number> {
  value: T;
}
export type mxTableCellAlignment = mxTableCellAlignmentValue<1>|mxTableCellAlignmentValue<2>|mxTableCellAlignmentValue<3>|mxTableCellAlignmentValue<4>|mxTableCellAlignmentValue<5>|mxTableCellAlignmentValue<6>|mxTableCellAlignmentValue<7>|mxTableCellAlignmentValue<8>|mxTableCellAlignmentValue<9>;

export interface mxTableDirectionValue<T extends number> {
  value: T;
}
export type mxTableDirection = mxTableDirectionValue<0>|mxTableDirectionValue<1>;

export interface mxMLineJustificationValue<T extends number> {
  value: T;
}
export type mxMLineJustification = mxMLineJustificationValue<0>|mxMLineJustificationValue<1>|mxMLineJustificationValue<2>;

export interface DimensionTypeValue<T extends number> {
  value: T;
}
export type DimensionType = DimensionTypeValue<0>|DimensionTypeValue<1>|DimensionTypeValue<2>|DimensionTypeValue<3>|DimensionTypeValue<4>|DimensionTypeValue<5>|DimensionTypeValue<6>|DimensionTypeValue<7>|DimensionTypeValue<8>|DimensionTypeValue<9>|DimensionTypeValue<10>;

export interface ImageTypeValue<T extends number> {
  value: T;
}
export type ImageType = ImageTypeValue<0>|ImageTypeValue<1>;

export interface HatchPatternTypeValue<T extends number> {
  value: T;
}
export type HatchPatternType = HatchPatternTypeValue<0>|HatchPatternTypeValue<1>|HatchPatternTypeValue<2>;

export interface DynamicInputFieldKindValue<T extends number> {
  value: T;
}
export type DynamicInputFieldKind = DynamicInputFieldKindValue<0>|DynamicInputFieldKindValue<1>|DynamicInputFieldKindValue<2>|DynamicInputFieldKindValue<3>|DynamicInputFieldKindValue<4>;

export interface CommandFlagValue<T extends number> {
  value: T;
}
export type CommandFlag = CommandFlagValue<0>|CommandFlagValue<1>|CommandFlagValue<2>|CommandFlagValue<4>|CommandFlagValue<8>|CommandFlagValue<16>|CommandFlagValue<32>;

export interface CommandStatusValue<T extends number> {
  value: T;
}
export type CommandStatus = CommandStatusValue<0>|CommandStatusValue<1>|CommandStatusValue<2>|CommandStatusValue<3>|CommandStatusValue<4>;

export interface InputTypeValue<T extends number> {
  value: T;
}
export type InputType = InputTypeValue<0>|InputTypeValue<1>|InputTypeValue<2>|InputTypeValue<3>|InputTypeValue<4>|InputTypeValue<5>|InputTypeValue<6>|InputTypeValue<7>;

export interface DynamicInputStepModeValue<T extends number> {
  value: T;
}
export type DynamicInputStepMode = DynamicInputStepModeValue<0>|DynamicInputStepModeValue<1>|DynamicInputStepModeValue<2>|DynamicInputStepModeValue<3>;

export interface SnapModeValue<T extends number> {
  value: T;
}
export type SnapMode = SnapModeValue<0>|SnapModeValue<1>|SnapModeValue<2>|SnapModeValue<4>|SnapModeValue<8>|SnapModeValue<16>|SnapModeValue<32>|SnapModeValue<64>|SnapModeValue<128>|SnapModeValue<256>|SnapModeValue<512>;

interface EmbindModule {
  mxVariant: {
    new(): mxVariant;
    fromInt(val: number): mxVariant;
    fromUInt(val: number): mxVariant;
    fromBool(val: boolean): mxVariant;
    fromLongLong(val: bigint): mxVariant;
    fromULongLong(val: bigint): mxVariant;
    fromLong(val: bigint): mxVariant;
    fromFloat(val: number): mxVariant;
    fromDouble(val: number): mxVariant;
    fromString(val: EmbindString): mxVariant;
    fromMap(map: DVariantMap): mxVariant;
    fromList(list: DVariantList): mxVariant;
    fromStringList(val: StringList): mxVariant;
    fromSize(val: mxSize): mxVariant;
    fromColor(color: mxColor): mxVariant;
    fromPoint(val: mxPoint): mxVariant;
    fromType(type: Type): mxVariant;
  };
  VectorString: {};
  DVariantMap: {
    new(): DVariantMap;
  };
  DVariantList: {
    new(): DVariantList;
  };
  mxFlag: {
    new(_0: number): mxFlag;
  };
  IncompatibleFlag: {
    new(_0: number): IncompatibleFlag;
  };
  StringList: {
    new(): StringList;
    /**
     * <summary>
     *  实现分词;
     *  </summary>
     *  <param name="text"></param>
     *  <returns></returns>
     */
    tokenizeText(text: EmbindString): StringList;
  };
  mxSize: {
    new(): mxSize;
    new(_0: number, _1: number): mxSize;
  };
  mxSizeF: {
    new(): mxSizeF;
    new(_0: mxSize): mxSizeF;
    new(_0: number, _1: number): mxSizeF;
  };
  mxColor: {
    new(): mxColor;
    new(_0: number, _1: number, _2: number, _3: number): mxColor;
    new(_0: number, _1: number, _2: number): mxColor;
    new(_0: EmbindString): mxColor;
    byLayer(): mxColor;
    byBlock(): mxColor;
    fromHsv(h: number, s: number, v: number, a: number): mxColor;
    fromHsl(h: number, s: number, l: number, a: number): mxColor;
    fromRgb1(rgb: number): mxColor;
    fromRgba(r: number, g: number, b: number, a: number): mxColor;
    fromRgb(r: number, g: number, b: number): mxColor;
    fromhtmlColor(color_name: EmbindString): mxColor;
    fromRgbF(r: number, g: number, b: number, a: number): mxColor;
    rgbColorFromIndex(index: number): mxColor;
    getColorIndex(color: number): number;
  };
  mxTransparency: {
    new(): mxTransparency;
    new(_0: number): mxTransparency;
    fromAlphaValue(value: number): mxTransparency;
    ByLayer(): mxTransparency;
    byBlock(): mxTransparency;
  };
  ISGObjectCheck: {
    new(): ISGObjectCheck;
  };
  mxIObject: {
    new(): mxIObject;
  };
  mxPoint: {
    new(): mxPoint;
    new(_0: number, _1: number): mxPoint;
    createPolar(radius: number, angle: number): mxPoint;
    getAverage(first: mxPoint, second: mxPoint): mxPoint;
    getMinimun(pos1: mxPoint, pos2: mxPoint): mxPoint;
    getMaximun(pos1: mxPoint, pos2: mxPoint): mxPoint;
    getDotProduct(v1: mxPoint, v2: mxPoint): number;
    scaleList(list: mxPoints, factors: mxPoint, center: mxPoint): void;
    rotateList(list: mxPoints, rotation: number): void;
    rotateListByPoint(list: mxPoints, rotation: number, pos: mxPoint): void;
    moveList(list: mxPoints, pos: mxPoint): void;
    getSortedByDistance(list: mxPoints, pos: mxPoint): mxPoints;
    getSortedByAngle(list: mxPoints, center: mxPoint, angle: number): mxPoints;
  };
  mxVector: {
    new(): mxVector;
    new(_0: number, _1: number, _2: number): mxVector;
  };
  Core: {
    new(): Core;
    /**
     * * \brief: loadLibrary 加载动态库;
     * 	 *
     * 	 * \param: lib_string 动态库路径
     * 	 * \returns:bool
     * 	 *
     */
    loadLibrary(lib_string: EmbindString): boolean;
    /**
     * * \brief: tr 多语言翻译字符串，支持软件的多国语言，需要使用这个函数，如代码中 tr("中文")
     * 	 *  如果使用英语会结果是 "英文" 前提是有多语言对照表;
     * 	 * \param: key
     * 	 * \returns:dan::mxString
     * 	 *
     */
    tr(key: EmbindString): string;
    /**
     * * \brief: printf 打印日志信息
     * 	 *
     * 	 * \param: text 日志内容
     * 	 * \param: tag_value  日志内容;
     * 	 * \param: tag  标记，不区分大小写
     * 	 * \returns:void
     * 	 *
     */
    printf(text: EmbindString): void;
    /**
     * * \brief: applicationPath
     * 	 *
     * 	 * \returns:dan::mxString
     * 	 *
     */
    applicationPath(): string;
    isLitterOrder(): boolean;
    /**
     * * \brief: isMobilePad 判断是否为移动端版本;
     * 	 *
     * 	 * \returns:bool
     * 	 *
     */
    isMobilePad(): boolean;
  };
  UndoCommand: {
    new(): UndoCommand;
    new(_0: EmbindString, _1: UndoCommand | null): UndoCommand;
    new(_0: EmbindString): UndoCommand;
    implement(_0: any): SwigDirector_UndoCommand;
    extend(_0: EmbindString, _1: any): any;
  };
  SwigDirector_UndoCommand: {};
  UndoStack: {
    new(): UndoStack;
  };
  mxImage: {
    new(_0: number, _1: number): mxImage;
    new(_0: number, _1: number, _2: ImageFormat): mxImage;
    load(file_name: EmbindString): mxImage;
  };
  mxImageSource: {
    new(_0: EmbindString, _1: number, _2: number): mxImageSource;
  };
  FloatList: {
    new(): FloatList;
  };
  mxPoints: {
    new(): mxPoints;
  };
  mxCommands: {
    new(): mxCommands;
  };
  mxVectors: {
    new(): mxVectors;
  };
  mxShapes: {
    new(): mxShapes;
  };
  DoubleList: {
    new(): DoubleList;
  };
  IntList: {
    new(): IntList;
  };
  mxRects: {
    new(): mxRects;
  };
  mxLayers: {
    new(): mxLayers;
  };
  mxLineTypes: {
    new(): mxLineTypes;
  };
  mxConstants: {
    new(): mxConstants;
    LABEL_INSET(): number;
    STACKLAYOUT(): string;
    STYLE_CHILDLAYOUT(): string;
    STYLE_CONTAINER(): string;
    MIN_HOTSPOT_SIZE(): number;
    MAX_HOTSPOT_SIZE(): number;
    STYLE_POINTS(): string;
    DEFAULT_VALID_COLOR(): string;
    DEFAULT_HOTSPOT(): number;
    DEFAULT_INVALID_COLOR(): string;
    OUTLINE_HIGHLIGHT_COLOR(): string;
    OUTLINE_HIGHLIGHT_STROKEWIDTH(): number;
    HIGHLIGHT_STROKEWIDTH(): number;
    HIGHLIGHT_SIZE(): number;
    HIGHLIGHT_OPACITY(): number;
    CURSOR_MOVABLE_VERTEX(): string;
    CURSOR_MOVABLE_EDGE(): string;
    CURSOR_LABEL_HANDLE(): string;
    CURSOR_TERMINAL_HANDLE(): string;
    CURSOR_BEND_HANDLE(): string;
    CURSOR_VIRTUAL_BEND_HANDLE(): string;
    CURSOR_CONNECT(): string;
    HIGHLIGHT_COLOR(): string;
    CONNECT_TARGET_COLOR(): string;
    INVALID_CONNECT_TARGET_COLOR(): string;
    DROP_TARGET_COLOR(): string;
    VALID_COLOR(): string;
    INVALID_COLOR(): string;
    EDGE_SELECTION_COLOR(): string;
    VERTEX_SELECTION_COLOR(): string;
    VERTEX_SELECTION_STROKEWIDTH(): number;
    EDGE_SELECTION_STROKEWIDTH(): number;
    VERTEX_SELECTION_DASHED(): boolean;
    EDGE_SELECTION_DASHED(): boolean;
    GUIDE_COLOR(): string;
    GUIDE_STROKEWIDTH(): number;
    OUTLINE_COLOR(): string;
    OUTLINE_STROKEWIDTH(): number;
    HANDLE_SIZE(): number;
    LABEL_HANDLE_SIZE(): number;
    HANDLE_FILLCOLOR(): string;
    HANDLE_STROKECOLOR(): string;
    LABEL_HANDLE_FILLCOLOR(): string;
    LABEL_OFFSET_POS(): string;
    CONNECT_HANDLE_FILLCOLOR(): string;
    LOCKED_HANDLE_FILLCOLOR(): string;
    OUTLINE_HANDLE_FILLCOLOR(): string;
    OUTLINE_HANDLE_STROKECOLOR(): string;
    DEFAULT_FONTFAMILY(): string;
    DEFAULT_FONTSIZE(): number;
    DEFAULT_TEXT_DIRECTION(): string;
    LINE_HEIGHT(): number;
    WORD_WRAP(): string;
    ABSOLUTE_LINE_HEIGHT(): boolean;
    DEFAULT_FONTSTYLE(): number;
    /**
     * * Variable=DEFAULT_STARTSIZE
     * 	 *
     * 	 * Defines the default start size for swimlanes. Default is 40.
     */
    DEFAULT_STARTSIZE(): number;
    /**
     * * Variable=DEFAULT_MARKERSIZE
     * 	 *
     * 	 * Defines the default size for all markers. Default is 6.
     */
    DEFAULT_MARKERSIZE(): number;
    /**
     * * Variable=DEFAULT_IMAGESIZE
     * 	 *
     * 	 * Defines the default width and height for images used in the
     * 	 * label shape. Default is 24.
     */
    DEFAULT_IMAGESIZE(): number;
    /**
     * * Variable=ENTITY_SEGMENT
     * 	 *
     * 	 * Defines the length of the horizontal segment of an Entity Relation.
     * 	 * This can be overridden using <mxConstants.STYLE_SEGMENT> style.
     * 	 * Default is 30.
     */
    ENTITY_SEGMENT(): number;
    /**
     * * Variable=RECTANGLE_ROUNDING_FACTOR
     * 	 *
     * 	 * Defines the rounding factor for rounded rectangles in percent between
     * 	 * 0 and 1. Values should be smaller than 0.5. Default is 0.15.
     */
    RECTANGLE_ROUNDING_FACTOR(): number;
    /**
     * * Variable=LINE_ARCSIZE
     * 	 *
     * 	 * Defines the size of the arcs for rounded edges. Default is 20.
     */
    LINE_ARCSIZE(): number;
    /**
     * * Variable=ARROW_SPACING
     * 	 *
     * 	 * Defines the spacing between the arrow shape and its terminals. Default is 0.
     */
    ARROW_SPACING(): number;
    /**
     * * Variable=ARROW_WIDTH
     * 	 *
     * 	 * Defines the width of the arrow shape. Default is 30.
     */
    ARROW_WIDTH(): number;
    /**
     * * Variable=ARROW_SIZE
     * 	 *
     * 	 * Defines the size of the arrowhead in the arrow shape. Default is 30.
     */
    ARROW_SIZE(): number;
    NONE(): string;
    STYLE_PERIMETER(): string;
    /**
     * * Variable=STYLE_PORT_CONSTRAINT
     * 	 *
     * 	 * Defines the direction(s) that edges are allowed to connect to cells in.
     * 	 * Possible values are "DIRECTION_NORTH; DIRECTION_SOUTH;
     * 	 * DIRECTION_EAST" and "DIRECTION_WEST". Value is
     * 	 * "portConstraint".
     */
    STYLE_PORT_CONSTRAINT(): string;
    /**
     * * Variable=STYLE_PORT_CONSTRAINT_ROTATION
     * 	 *
     * 	 * Define whether port constraint directions are rotated with vertex
     * 	 * rotation. 0 (default) causes port constraints to remain absolute;
     * 	 * relative to the graph; 1 causes the constraints to rotate with
     * 	 * the vertex. Value is "portConstraintRotation".
     */
    STYLE_PORT_CONSTRAINT_ROTATION(): string;
    /**
     * * Variable=STYLE_SOURCE_PORT_CONSTRAINT
     * 	 *
     * 	 * Defines the direction(s) that edges are allowed to connect to sources in.
     * 	 * Possible values are "DIRECTION_NORTH; DIRECTION_SOUTH; DIRECTION_EAST"
     * 	 * and "DIRECTION_WEST". Value is "sourcePortConstraint".
     */
    STYLE_SOURCE_PORT_CONSTRAINT(): string;
    /**
     * * Variable=STYLE_TARGET_PORT_CONSTRAINT
     * 	 *
     * 	 * Defines the direction(s) that edges are allowed to connect to targets in.
     * 	 * Possible values are "DIRECTION_NORTH; DIRECTION_SOUTH; DIRECTION_EAST"
     * 	 * and "DIRECTION_WEST". Value is "targetPortConstraint".
     */
    STYLE_TARGET_PORT_CONSTRAINT(): string;
    /**
     * * Variable=STYLE_OPACITY
     * 	 *
     * 	 * Defines the key for the opacity style. The type of the value is
     * 	 * numeric and the possible range is 0-100. Value is "opacity".
     */
    STYLE_OPACITY(): string;
    /**
     * * Variable=STYLE_FILL_OPACITY
     * 	 *
     * 	 * Defines the key for the fill opacity style. The type of the value is
     * 	 * numeric and the possible range is 0-100. Value is "fillOpacity".
     */
    STYLE_FILL_OPACITY(): string;
    /**
     * * Variable=STYLE_STROKE_OPACITY
     * 	 *
     * 	 * Defines the key for the stroke opacity style. The type of the value is
     * 	 * numeric and the possible range is 0-100. Value is "strokeOpacity".
     */
    STYLE_STROKE_OPACITY(): string;
    /**
     * * Variable=STYLE_TEXT_OPACITY
     * 	 *
     * 	 * Defines the key for the text opacity style. The type of the value is
     * 	 * numeric and the possible range is 0-100. Value is "textOpacity".
     */
    STYLE_TEXT_OPACITY(): string;
    /**
     * * Variable=STYLE_TEXT_DIRECTION
     * 	 *
     * 	 * Defines the key for the text direction style. Possible values are
     * 	 * "TEXT_DIRECTION_DEFAULT; TEXT_DIRECTION_AUTO; TEXT_DIRECTION_LTR"
     * 	 * and "TEXT_DIRECTION_RTL". Value is "textDirection".
     * 	 * The default value for the style is defined in <DEFAULT_TEXT_DIRECTION>.
     * 	 * It is used is no value is defined for this key in a given style. This is
     * 	 * an experimental style that is currently ignored in the backends.
     */
    STYLE_TEXT_DIRECTION(): string;
    /**
     * * Variable=STYLE_OVERFLOW
     * 	 *
     * 	 * Defines the key for the overflow style. Possible values are "visible";
     * 	 * "hidden"; "fill" and "width". The default value is "visible". This value
     * 	 * specifies how overlapping vertex labels are handled. A value of
     * 	 * "visible" will show the complete label. A value of "hidden" will clip
     * 	 * the label so that it does not overlap the vertex bounds. A value of
     * 	 * "fill" will use the vertex bounds and a value of "width" will use the
     * 	 * vertex width for the label. See <mxGraph.isLabelClipped>. Note that
     * 	 * the vertical alignment is ignored for overflow fill and for horizontal
     * 	 * alignment; left should be used to avoid pixel offsets in Internet Explorer
     * 	 * 11 and earlier or if foreignObjects are disabled. Value is "overflow".
     */
    STYLE_OVERFLOW(): string;
    /**
     * * Variable=STYLE_ORTHOGONAL
     * 	 *
     * 	 * Defines if the connection points on either end of the edge should be
     * 	 * computed so that the edge is vertical or horizontal if possible and
     * 	 * if the point is not at a fixed location. Default is false. This is
     * 	 * used in <mxGraph.isOrthogonal>; which also returns true if the edgeStyle
     * 	 * of the edge is an elbow or entity. Value is "orthogonal".
     */
    STYLE_ORTHOGONAL(): string;
    /**
     * * Variable=STYLE_EXIT_X
     * 	 *
     * 	 * Defines the key for the horizontal relative coordinate connection point
     * 	 * of an edge with its source terminal. Value is "exitX".
     */
    STYLE_EXIT_X(): string;
    /**
     * * Variable=STYLE_EXIT_Y
     * 	 *
     * 	 * Defines the key for the vertical relative coordinate connection point
     * 	 * of an edge with its source terminal. Value is "exitY".
     */
    STYLE_EXIT_Y(): string;
    /**
     * * Variable=STYLE_EXIT_DX
     * 	*
     * 	* Defines the key for the horizontal offset of the connection point
     * 	* of an edge with its source terminal. Value is "exitDx".
     */
    STYLE_EXIT_DX(): string;
    /**
     * * Variable=STYLE_EXIT_DY
     * 	*
     * 	* Defines the key for the vertical offset of the connection point
     * 	* of an edge with its source terminal. Value is "exitDy".
     */
    STYLE_EXIT_DY(): string;
    /**
     * * Variable=STYLE_EXIT_PERIMETER
     * 	 *
     * 	 * Defines if the perimeter should be used to find the exact entry point
     * 	 * along the perimeter of the source. Possible values are 0 (false) and
     * 	 * 1 (true). Default is 1 (true). Value is "exitPerimeter".
     */
    STYLE_EXIT_PERIMETER(): string;
    /**
     * * Variable=STYLE_ENTRY_X
     * 	 *
     * 	 * Defines the key for the horizontal relative coordinate connection point
     * 	 * of an edge with its target terminal. Value is "entryX".
     */
    STYLE_ENTRY_X(): string;
    /**
     * * Variable=STYLE_ENTRY_Y
     * 	 *
     * 	 * Defines the key for the vertical relative coordinate connection point
     * 	 * of an edge with its target terminal. Value is "entryY".
     */
    STYLE_ENTRY_Y(): string;
    /**
     * * Variable=STYLE_ENTRY_DX
     * 	 *
     * 	* Defines the key for the horizontal offset of the connection point
     * 	* of an edge with its target terminal. Value is "entryDx".
     */
    STYLE_ENTRY_DX(): string;
    /**
     * * Variable=STYLE_ENTRY_DY
     * 	 *
     * 	* Defines the key for the vertical offset of the connection point
     * 	* of an edge with its target terminal. Value is "entryDy".
     */
    STYLE_ENTRY_DY(): string;
    /**
     * * Variable=STYLE_ENTRY_PERIMETER
     * 	 *
     * 	 * Defines if the perimeter should be used to find the exact entry point
     * 	 * along the perimeter of the target. Possible values are 0 (false) and
     * 	 * 1 (true). Default is 1 (true). Value is "entryPerimeter".
     */
    STYLE_ENTRY_PERIMETER(): string;
    /**
     * * Variable=STYLE_WHITE_SPACE
     * 	 *
     * 	 * Defines the key for the white-space style. Possible values are "nowrap"
     * 	 * and "wrap". The default value is "nowrap". This value specifies how
     * 	 * white-space inside a HTML vertex label should be handled. A value of
     * 	 * "nowrap" means the text will never wrap to the next line until a
     * 	 * linefeed is encountered. A value of "wrap" means text will wrap when
     * 	 * necessary. This style is only used for HTML labels.
     * 	 * See <mxGraph.isWrapping>. Value is "whiteSpace".
     */
    STYLE_WHITE_SPACE(): string;
    /**
     * * Variable=STYLE_ROTATION
     * 	 *
     * 	 * Defines the key for the rotation style. The type of the value is
     * 	 * numeric and the possible range is 0-360. Value is "rotation".
     */
    STYLE_ROTATION(): string;
    /** shape对象的填充颜色; */
    STYLE_FILLCOLOR(): string;
    /**
     * * Variable=STYLE_POINTER_EVENTS
     * 	 *
     * 	 * Specifies if pointer events should be fired on transparent backgrounds.
     * 	 * This style is currently only supported in <mxRectangleShape>. Default
     * 	 * is true. Value is "pointerEvents". This is typically set to
     * 	 * false in groups where the transparent part should allow any underlying
     * 	 * cells to be clickable.
     */
    STYLE_POINTER_EVENTS(): string;
    /**
     * * Variable=STYLE_SWIMLANE_FILLCOLOR
     * 	 *
     * 	 * Defines the key for the fill color of the swimlane background. Possible
     * 	 * values are all HTML color names or HEX codes. Default is no background.
     * 	 * Value is "swimlaneFillColor".
     */
    STYLE_SWIMLANE_FILLCOLOR(): string;
    /**
     * * Variable=STYLE_MARGIN
     * 	 *
     * 	 * Defines the key for the margin between the ellipses in the double ellipse shape.
     * 	 * Possible values are all positive numbers. Value is "margin".
     */
    STYLE_MARGIN(): string;
    /**
     * * Variable=STYLE_GRADIENTCOLOR
     * 	 *
     * 	 * Defines the key for the gradient color. Possible values are all HTML color
     * 	 * names or HEX codes; as well as special keywords such as "swimlane;
     * 	 * "inherit" or "indicated" to use the color code of a related cell or the
     * 	 * indicator shape. This is ignored if no fill color is defined. Value is
     * 	 * "gradientColor".
     */
    STYLE_GRADIENTCOLOR(): string;
    STYLE_GRADIENT_DIRECTION(): string;
    /** shape对象的边界颜色; */
    STYLE_STROKECOLOR(): string;
    STYLE_LINETYPE(): string;
    STYLE_LINETYPE_SCALE(): string;
    STYLE_SEPARATORCOLOR(): string;
    STYLE_STROKEWIDTH(): string;
    STYLE_ALIGN(): string;
    STYLE_VERTICAL_ALIGN(): string;
    STYLE_LABEL_WIDTH(): string;
    STYLE_LABEL_POSITION(): string;
    STYLE_LABEL_DIRECTION(): string;
    STYLE_VERTICAL_LABEL_POSITION(): string;
    STYLE_IMAGE_ASPECT(): string;
    STYLE_IMAGE_ALIGN(): string;
    STYLE_IMAGE_VERTICAL_ALIGN(): string;
    /**
     * * Variable=STYLE_GLASS
     * 	 *
     * 	 * Defines the key for the glass style. Possible values are 0 (disabled) and
     * 	 * 1(enabled). The default value is 0. This is used in <mxLabel>. Value is
     * 	 * "glass".
     */
    STYLE_GLASS(): string;
    /**
     * * Variable=STYLE_IMAGE
     * 	 *
     * 	 * Defines the key for the image style. Possible values are any image URL;
     * 	 * the type of the value is String. This is the path to the image that is
     * 	 * to be displayed within the label of a vertex. Data URLs should use the
     * 	 * following format=data:image/png;xyz where xyz is the base64 encoded
     * 	 * data (without the "base64"-prefix). Note that Data URLs are only
     * 	 * supported in modern browsers. Value is "image".
     */
    STYLE_IMAGE(): string;
    /**
     * * Variable=STYLE_IMAGE_WIDTH
     * 	 *
     * 	 * Defines the key for the imageWidth style. The type of this value is
     * 	 * int; the value is the image width in pixels and must be greater than 0.
     * 	 * Value is "imageWidth".
     */
    STYLE_IMAGE_WIDTH(): string;
    /**
     * * Variable=STYLE_IMAGE_HEIGHT
     * 	 *
     * 	 * Defines the key for the imageHeight style. The type of this value is
     * 	 * int; the value is the image height in pixels and must be greater than 0.
     * 	 * Value is "imageHeight".
     */
    STYLE_IMAGE_HEIGHT(): string;
    /**
     * * Variable=STYLE_IMAGE_BACKGROUND
     * 	 *
     * 	 * Defines the key for the image background color. This style is only used
     * 	 * in <mxImageShape>. Possible values are all HTML color names or HEX
     * 	 * codes. Value is "imageBackground".
     */
    STYLE_IMAGE_BACKGROUND(): string;
    /**
     * * Variable=STYLE_IMAGE_BORDER
     * 	 *
     * 	 * Defines the key for the image border color. This style is only used in
     * 	 * <mxImageShape>. Possible values are all HTML color names or HEX codes.
     * 	 * Value is "imageBorder".
     */
    STYLE_IMAGE_BORDER(): string;
    STYLE_IMAGE_USERCOLOR(): string;
    /**
     * * Variable=STYLE_FLIPH  水平方向翻转，这种样式只实用于mximageshape对象，这个值只能是0,和1
     * 	 *
     * 	 * Defines the key for the horizontal image flip. This style is only used
     * 	 * in <mxImageShape>. Possible values are 0 and 1. Default is 0. Value is
     * 	 * "flipH".
     */
    STYLE_FLIPH(): string;
    /**
     * * Variable=STYLE_FLIPV  垂直方向翻转，这种样式只实用于mximageshape对象，这个值只能是0,和1
     * 	 *
     */
    STYLE_FLIPV(): string;
    /**
     * * Variable=STYLE_NOLABEL
     * 	 *
     * 	 * Defines the key for the noLabel style. If this is true then no label is
     * 	 * visible for a given cell. Possible values are true or false (1 or 0).
     * 	 * Default is false. Value is "noLabel".
     */
    STYLE_NOLABEL(): string;
    /**
     * * Variable=STYLE_NOEDGESTYLE
     * 	 *
     * 	 * Defines the key for the noEdgeStyle style. If this is true then no edge
     * 	 * style is applied for a given edge. Possible values are true or false
     * 	 * (1 or 0). Default is false. Value is "noEdgeStyle".
     */
    STYLE_NOEDGESTYLE(): string;
    /**
     * * Variable=STYLE_LABEL_BACKGROUNDCOLOR
     * 	 *
     * 	 * Defines the key for the label background color. Possible values are all
     * 	 * HTML color names or HEX codes. Value is "labelBackgroundColor".
     */
    STYLE_LABEL_BACKGROUNDCOLOR(): string;
    /**
     * * Variable=STYLE_LABEL_BORDERCOLOR
     * 	 *
     * 	 * Defines the key for the label border color. Possible values are all
     * 	 * HTML color names or HEX codes. Value is "labelBorderColor".
     */
    STYLE_LABEL_BORDERCOLOR(): string;
    /**
     * * Variable=STYLE_LABEL_PADDING
     * 	 *
     * 	 * Defines the key for the label padding; ie. the space between the label
     * 	 * border and the label. Value is "labelPadding".
     */
    STYLE_LABEL_PADDING(): string;
    /**
     * * Variable=STYLE_INDICATOR_SHAPE
     * 	 *
     * 	 * Defines the key for the indicator shape used within an <mxLabel>.
     * 	 * Possible values are all SHAPE_* constants or the names of any new
     * 	 * shapes. The indicatorShape has precedence over the indicatorImage.
     * 	 * Value is "indicatorShape".
     */
    STYLE_INDICATOR_SHAPE(): string;
    /**
     * * Variable=STYLE_INDICATOR_IMAGE
     * 	 *
     * 	 * Defines the key for the indicator image used within an <mxLabel>.
     * 	 * Possible values are all image URLs. The indicatorShape has
     * 	 * precedence over the indicatorImage. Value is "indicatorImage".
     */
    STYLE_INDICATOR_IMAGE(): string;
    /**
     * * Variable=STYLE_INDICATOR_COLOR
     * 	 *
     * 	 * Defines the key for the indicatorColor style. Possible values are all
     * 	 * HTML color names or HEX codes; as well as the special "swimlane" keyword
     * 	 * to refer to the color of the parent swimlane if one exists. Value is
     * 	 * "indicatorColor".
     */
    STYLE_INDICATOR_COLOR(): string;
    /**
     * * Variable=STYLE_INDICATOR_STROKECOLOR
     * 	 *
     * 	 * Defines the key for the indicator stroke color in <mxLabel>.
     * 	 * Possible values are all color codes. Value is "indicatorStrokeColor".
     */
    STYLE_INDICATOR_STROKECOLOR(): string;
    /**
     * * Variable=STYLE_INDICATOR_GRADIENTCOLOR
     * 	 *
     * 	 * Defines the key for the indicatorGradientColor style. Possible values
     * 	 * are all HTML color names or HEX codes. This style is only supported in
     * 	 * <SHAPE_LABEL> shapes. Value is "indicatorGradientColor".
     */
    STYLE_INDICATOR_GRADIENTCOLOR(): string;
    /**
     * * Variable=STYLE_INDICATOR_SPACING
     * 	 *
     * 	 * The defines the key for the spacing between the label and the
     * 	 * indicator in <mxLabel>. Possible values are in pixels. Value is
     * 	 * "indicatorSpacing".
     */
    STYLE_INDICATOR_SPACING(): string;
    /**
     * * Variable=STYLE_INDICATOR_WIDTH
     * 	 *
     * 	 * Defines the key for the indicator width. Possible values start at 0 (in
     * 	 * pixels). Value is "indicatorWidth".
     */
    STYLE_INDICATOR_WIDTH(): string;
    /**
     * * Variable=STYLE_INDICATOR_HEIGHT
     * 	 *
     * 	 * Defines the key for the indicator height. Possible values start at 0 (in
     * 	 * pixels). Value is "indicatorHeight".
     */
    STYLE_INDICATOR_HEIGHT(): string;
    /**
     * * Variable=STYLE_INDICATOR_DIRECTION
     * 	 *
     * 	 * Defines the key for the indicatorDirection style. The direction style is
     * 	 * used to specify the direction of certain shapes (eg. <mxTriangle>).
     * 	 * Possible values are <DIRECTION_EAST> (default); <DIRECTION_WEST>;
     * 	 * <DIRECTION_NORTH> and <DIRECTION_SOUTH>. Value is "indicatorDirection".
     */
    STYLE_INDICATOR_DIRECTION(): string;
    /**
     * * Variable=STYLE_SHADOW
     * 	 *
     * 	 * Defines the key for the shadow style. The type of the value is Boolean.
     * 	 * Value is "shadow".
     */
    STYLE_SHADOW(): string;
    /**
     * * Variable=STYLE_SEGMENT
     * 	 *
     * 	 * Defines the key for the segment style. The type of this value is float
     * 	 * and the value represents the size of the horizontal segment of the
     * 	 * entity relation style. Default is ENTITY_SEGMENT. Value is "segment".
     */
    STYLE_SEGMENT(): string;
    /**
     * * Variable=STYLE_ENDARROW
     * 	 *
     * 	 * Defines the key for the end arrow marker. Possible values are all
     * 	 * constants with an ARROW-prefix. This is only used in <mxConnector>.
     * 	 * Value is "endArrow".
     * 	 *
     * 	 * Example:
     * 	 * (code)
     * 	 * style[mxConstants.STYLE_ENDARROW] = mxConstants.ARROW_CLASSIC;
     * 	 * (end)
     */
    STYLE_ENDARROW(): string;
    /**
     * * Variable=STYLE_STARTARROW
     * 	 *
     * 	 * Defines the key for the start arrow marker. Possible values are all
     * 	 * constants with an ARROW-prefix. This is only used in <mxConnector>.
     * 	 * See <STYLE_ENDARROW>. Value is "startArrow".
     */
    STYLE_STARTARROW(): string;
    /**
     * * Variable=STYLE_ENDSIZE
     * 	 *
     * 	 * Defines the key for the endSize style. The type of this value is numeric
     * 	 * and the value represents the size of the end marker in pixels. Value is
     * 	 * "endSize".
     */
    STYLE_ENDSIZE(): string;
    /**
     * * Variable=STYLE_STARTSIZE
     * 	 *
     * 	 * Defines the key for the startSize style. The type of this value is
     * 	 * numeric and the value represents the size of the start marker or the
     * 	 * size of the swimlane title region depending on the shape it is used for.
     * 	 * Value is "startSize".
     */
    STYLE_STARTSIZE(): string;
    /**
     * * Variable=STYLE_SWIMLANE_LINE
     * 	 *
     * 	 * Defines the key for the swimlaneLine style. This style specifies whether
     * 	 * the line between the title regio of a swimlane should be visible. Use 0
     * 	 * for hidden or 1 (default) for visible. Value is "swimlaneLine".
     */
    STYLE_SWIMLANE_LINE(): string;
    /**
     * * Variable=STYLE_ENDFILL
     * 	 *
     * 	 * Defines the key for the endFill style. Use 0 for no fill or 1 (default)
     * 	 * for fill. (This style is only exported via <mxImageExport>.) Value is
     * 	 * "endFill".
     */
    STYLE_ENDFILL(): string;
    /**
     * * Variable=STYLE_STARTFILL
     * 	 *
     * 	 * Defines the key for the startFill style. Use 0 for no fill or 1 (default)
     * 	 * for fill. (This style is only exported via <mxImageExport>.) Value is
     * 	 * "startFill".
     */
    STYLE_STARTFILL(): string;
    /**
     * * Variable=STYLE_DASHED
     * 	 *
     * 	 * Defines the key for the dashed style. Use 0 (default) for non-dashed or 1
     * 	 * for dashed. Value is "dashed".
     */
    STYLE_DASHED(): string;
    /**
     * * Variable=STYLE_DASH_PATTERN
     * 	 *
     * 	 * Defines the key for the dashed pattern style in SVG and image exports.
     * 	 * The type of this value is a space separated list of numbers that specify
     * 	 * a custom-defined dash pattern. Dash styles are defined in terms of the
     * 	 * length of the dash (the drawn part of the stroke) and the length of the
     * 	 * space between the dashes. The lengths are relative to the line width=a
     * 	 * length of "1" is equal to the line width. VML ignores this style and
     * 	 * uses dashStyle instead as defined in the VML specification. This style
     * 	 * is only used in the <mxConnector> shape. Value is "dashPattern".
     */
    STYLE_DASH_PATTERN(): string;
    /**
     * * Variable=STYLE_FIX_DASH
     * 	 *
     * 	 * Defines the key for the fixDash style. Use 0 (default) for dash patterns
     * 	 * that depend on the linewidth and 1 for dash patterns that ignore the
     * 	 * line width. Value is "fixDash".
     */
    STYLE_FIX_DASH(): string;
    /**
     * * Variable=STYLE_ROUNDED
     * 	 *
     * 	 * Defines the key for the rounded style. The type of this value is
     * 	 * Boolean. For edges this determines whether or not joins between edges
     * 	 * segments are smoothed to a rounded finish. For vertices that have the
     * 	 * rectangle shape; this determines whether or not the rectangle is
     * 	 * rounded. Use 0 (default) for non-rounded or 1 for rounded. Value is
     * 	 * "rounded".
     */
    STYLE_ROUNDED(): string;
    /**
     * * Variable=STYLE_CURVED
     * 	 *
     * 	 * Defines the key for the curved style. The type of this value is
     * 	 * Boolean. It is only applicable for connector shapes. Use 0 (default)
     * 	 * for non-curved or 1 for curved. Value is "curved".
     */
    STYLE_CURVED(): string;
    /**
     * * Variable=STYLE_ARCSIZE
     * 	 *
     * 	 * Defines the rounding factor for a rounded rectangle in percent (without
     * 	 * the percent sign). Possible values are between 0 and 100. If this value
     * 	 * is not specified then RECTANGLE_ROUNDING_FACTOR * 100 is used. For
     * 	 * edges; this defines the absolute size of rounded corners in pixels. If
     * 	 * this values is not specified then LINE_ARCSIZE is used.
     * 	 * (This style is only exported via <mxImageExport>.) Value is "arcSize".
     */
    STYLE_ARCSIZE(): string;
    /**
     * * Variable=STYLE_ABSOLUTE_ARCSIZE
     * 	 *
     * 	 * Defines the key for the absolute arc size style. This specifies if
     * 	 * arcSize for rectangles is abolute or relative. Possible values are 1
     * 	 * and 0 (default). Value is "absoluteArcSize".
     */
    STYLE_ABSOLUTE_ARCSIZE(): string;
    /**
     * * Variable=STYLE_SOURCE_PERIMETER_SPACING
     * 	 *
     * 	 * Defines the key for the source perimeter spacing. The type of this value
     * 	 * is numeric. This is the distance between the source connection point of
     * 	 * an edge and the perimeter of the source vertex in pixels. This style
     * 	 * only applies to edges. Value is "sourcePerimeterSpacing".
     */
    STYLE_SOURCE_PERIMETER_SPACING(): string;
    /**
     * * Variable=STYLE_TARGET_PERIMETER_SPACING
     * 	 *
     * 	 * Defines the key for the target perimeter spacing. The type of this value
     * 	 * is numeric. This is the distance between the target connection point of
     * 	 * an edge and the perimeter of the target vertex in pixels. This style
     * 	 * only applies to edges. Value is "targetPerimeterSpacing".
     */
    STYLE_TARGET_PERIMETER_SPACING(): string;
    /**
     * * Variable=STYLE_PERIMETER_SPACING
     * 	 *
     * 	 * Defines the key for the perimeter spacing. This is the distance between
     * 	 * the connection point and the perimeter in pixels. When used in a vertex
     * 	 * style; this applies to all incoming edges to floating ports (edges that
     * 	 * terminate on the perimeter of the vertex). When used in an edge style;
     * 	 * this spacing applies to the source and target separately; if they
     * 	 * terminate in floating ports (on the perimeter of the vertex). Value is
     * 	 * "perimeterSpacing".
     */
    STYLE_PERIMETER_SPACING(): string;
    /**
     * * Variable=STYLE_SPACING
     * 	 *
     * 	 * Defines the key for the spacing. The value represents the spacing; in
     * 	 * pixels; added to each side of a label in a vertex (style applies to
     * 	 * vertices only). Value is "spacing".
     */
    STYLE_SPACING(): string;
    /**
     * * Variable=STYLE_SPACING_TOP
     * 	 *
     * 	 * Defines the key for the spacingTop style. The value represents the
     * 	 * spacing; in pixels; added to the top side of a label in a vertex (style
     * 	 * applies to vertices only). Value is "spacingTop".
     */
    STYLE_SPACING_TOP(): string;
    /**
     * * Variable=STYLE_SPACING_LEFT
     * 	 *
     * 	 * Defines the key for the spacingLeft style. The value represents the
     * 	 * spacing; in pixels; added to the left side of a label in a vertex (style
     * 	 * applies to vertices only). Value is "spacingLeft".
     */
    STYLE_SPACING_LEFT(): string;
    /**
     * * Variable=STYLE_SPACING_BOTTOM
     * 	 *
     * 	 * Defines the key for the spacingBottom style The value represents the
     * 	 * spacing; in pixels; added to the bottom side of a label in a vertex
     * 	 * (style applies to vertices only). Value is "spacingBottom".
     */
    STYLE_SPACING_BOTTOM(): string;
    /**
     * * Variable=STYLE_SPACING_RIGHT
     * 	 *
     * 	 * Defines the key for the spacingRight style The value represents the
     * 	 * spacing; in pixels; added to the right side of a label in a vertex (style
     * 	 * applies to vertices only). Value is "spacingRight".
     */
    STYLE_SPACING_RIGHT(): string;
    /**
     * * Variable=STYLE_HORIZONTAL
     * 	 *
     * 	 * Defines the key for the horizontal style. Possible values are
     * 	 * true or false. This value only applies to vertices. If the <STYLE_SHAPE>
     * 	 * is "SHAPE_SWIMLANE" a value of false indicates that the
     * 	 * swimlane should be drawn vertically; true indicates to draw it
     * 	 * horizontally. If the shape style does not indicate that this vertex is a
     * 	 * swimlane; this value affects only whether the label is drawn
     * 	 * horizontally or vertically. Value is "horizontal".
     */
    STYLE_HORIZONTAL(): string;
    /**
     * * Variable=STYLE_DIRECTION
     * 	 *
     * 	 * Defines the key for the direction style. The direction style is used
     * 	 * to specify the direction of certain shapes (eg. <mxTriangle>).
     * 	 * Possible values are <DIRECTION_EAST> (default); <DIRECTION_WEST>;
     * 	 * <DIRECTION_NORTH> and <DIRECTION_SOUTH>. Value is "direction".
     */
    STYLE_DIRECTION(): string;
    /**
     * * Variable=STYLE_ANCHOR_POINT_DIRECTION
     * 	 *
     * 	 * Defines the key for the anchorPointDirection style. The defines if the
     * 	 * direction style should be taken into account when computing the fixed
     * 	 * point location for connected edges. Default is 1 (yes). Set this to 0
     * 	 * to ignore the direction style for fixed connection points. Value is
     * 	 * "anchorPointDirection".
     */
    STYLE_ANCHOR_POINT_DIRECTION(): string;
    /**
     * * Variable=STYLE_ELBOW
     * 	 *
     * 	 * Defines the key for the elbow style. Possible values are
     * 	 * <ELBOW_HORIZONTAL> and <ELBOW_VERTICAL>. Default is <ELBOW_HORIZONTAL>.
     * 	 * This defines how the three segment orthogonal edge style leaves its
     * 	 * terminal vertices. The vertical style leaves the terminal vertices at
     * 	 * the top and bottom sides. Value is "elbow".
     */
    STYLE_ELBOW(): string;
    /**
     * * Variable=STYLE_FONTCOLOR
     * 	 *
     * 	 * Defines the key for the fontColor style. Possible values are all HTML
     * 	 * color names or HEX codes. Value is "fontColor".
     */
    STYLE_FONTCOLOR(): string;
    /**
     * * Variable=STYLE_FONTFAMILY
     * 	 *
     * 	 * Defines the key for the fontFamily style. Possible values are names such
     * 	 * as Arial; Dialog; Verdana; Times New Roman. The value is of type String.
     * 	 * Value is fontFamily.
     */
    STYLE_FONTFAMILY(): string;
    /**
     * * Variable=STYLE_FONTSIZE
     * 	 *
     * 	 * Defines the key for the fontSize style (in px). The type of the value
     * 	 * is int. Value is "fontSize".
     */
    STYLE_FONTSIZE(): string;
    STYLE_FONTSTYLE(): string;
    /**
     * * Variable=STYLE_ASPECT
     * 	 *
     * 	 * Defines the key for the aspect style. Possible values are empty or fixed.
     * 	 * If fixed is used then the aspect ratio of the cell will be maintained
     * 	 * when resizing. Default is empty. Value is "aspect".
     */
    STYLE_ASPECT(): string;
    /**
     * * Variable=STYLE_AUTOSIZE
     * 	 *
     * 	 * Defines the key for the autosize style. This specifies if a cell should be
     * 	 * resized automatically if the value has changed. Possible values are 0 or 1.
     * 	 * Default is 0. See <mxGraph.isAutoSizeCell>. This is normally combined with
     * 	 * <STYLE_RESIZABLE> to disable manual sizing. Value is "autosize".
     */
    STYLE_AUTOSIZE(): string;
    /**
     * * Variable=STYLE_FOLDABLE
     * 	 *
     * 	 * Defines the key for the foldable style. This specifies if a cell is foldable
     * 	 * using a folding icon. Possible values are 0 or 1. Default is 1. See
     * 	 * <mxGraph.isCellFoldable>. Value is "foldable".
     */
    STYLE_FOLDABLE(): string;
    /**
     * * Variable=STYLE_EDITABLE
     * 	 *
     * 	 * Defines the key for the editable style. This specifies if the value of
     * 	 * a cell can be edited using the in-place editor. Possible values are 0 or
     * 	 * 1. Default is 1. See <mxGraph.isCellEditable>. Value is "editable".
     */
    STYLE_EDITABLE(): string;
    /**
     * * Variable=STYLE_BACKGROUND_OUTLINE
     * 	 *
     * 	 * Defines the key for the backgroundOutline style. This specifies if a
     * 	 * only the background of a cell should be painted when it is highlighted.
     * 	 * Possible values are 0 or 1. Default is 0. Value is "backgroundOutline".
     */
    STYLE_BACKGROUND_OUTLINE(): string;
    STYLE_BENDABLE(): string;
    STYLE_MOVEABLE(): string;
    STYLE_ROTATABLE(): string;
    STYLE_RESIZABLE(): string;
    STYLE_CLONEABLE(): string;
    STYLE_DELETABLE(): string;
    STYLE_SHAPE(): string;
    STYLE_EDGE(): string;
    STYLE_JETTY_SIZE(): string;
    STYLE_SOURCE_JETTY_SIZE(): string;
    STYLE_TARGET_JETTY_SIZE(): string;
    STYLE_LOOP(): string;
    STYLE_ORTHOGONAL_LOOP(): string;
    STYLE_ROUTING_CENTER_X(): string;
    STYLE_ROUTING_CENTER_Y(): string;
    FONT_BOLD(): number;
    FONT_ITALIC(): number;
    FONT_UNDERLINE(): number;
    FONT_STRIKETHROUGH(): number;
    LINETYPE_CONTINUOUS(): string;
    STYLE_BYLAYER(): string;
    STYLE_LAYERNAME(): string;
    STYLE_BYBLOCK(): string;
    SHAPE_RECTANGLE(): string;
    SHAPE_ELLIPSE(): string;
    SHAPE_DOUBLE_ELLIPSE(): string;
    SHAPE_RHOMBUS(): string;
    SHAPE_LINE(): string;
    SHAPE_IMAGE(): string;
    SHAPE_ARROW(): string;
    SHAPE_ARROW_CONNECTOR(): string;
    SHAPE_LABEL(): string;
    SHAPE_CYLINDER(): string;
    SHAPE_SWIMLANE(): string;
    SHAPE_CONNECTOR(): string;
    SHAPE_ACTOR(): string;
    SHAPE_CLOUD(): string;
    SHAPE_TRIANGLE(): string;
    SHAPE_TABLE(): string;
    SHAPE_HEXAGON(): string;
    ARROW_CLASSIC(): string;
    ARROW_CLASSIC_THIN(): string;
    ARROW_BLOCK(): string;
    ARROW_BLOCK_THIN(): string;
    ARROW_OPEN(): string;
    ARROW_OPEN_THIN(): string;
    ARROW_OVAL(): string;
    ARROW_DIAMOND(): string;
    ARROW_DIAMOND_THIN(): string;
    ALIGN_LEFT(): string;
    ALIGN_CENTER(): string;
    ALIGN_RIGHT(): string;
    ALIGN_TOP(): string;
    ALIGN_MIDDLE(): string;
    ALIGN_BOTTOM(): string;
    DIRECTION_NORTH(): string;
    DIRECTION_SOUTH(): string;
    DIRECTION_EAST(): string;
    DIRECTION_WEST(): string;
    TEXT_DIRECTION_DEFAULT(): string;
    TEXT_DIRECTION_AUTO(): string;
    TEXT_DIRECTION_LTR(): string;
    TEXT_DIRECTION_RTL(): string;
    DIRECTION_MASK_NONE(): number;
    DIRECTION_MASK_WEST(): number;
    DIRECTION_MASK_NORTH(): number;
    DIRECTION_MASK_SOUTH(): number;
    DIRECTION_MASK_EAST(): number;
    ELBOW_VERTICAL(): string;
    ELBOW_HORIZONTAL(): string;
    EDGESTYLE_ELBOW(): string;
    EDGESTYLE_ENTITY_RELATION(): string;
    EDGESTYLE_LOOP(): string;
    EDGESTYLE_SIDETOSIDE(): string;
    EDGESTYLE_TOPTOBOTTOM(): string;
    EDGESTYLE_ORTHOGONAL(): string;
    EDGESTYLE_SEGMENT(): string;
    PERIMETER_ELLIPSE(): string;
    PERIMETER_RECTANGLE(): string;
    PERIMETER_RHOMBUS(): string;
    PERIMETER_HEXAGON(): string;
    PERIMETER_TRIANGLE(): string;
  };
  mxUtils: {
    new(): mxUtils;
    /**
     * * \brief 旋转坐标点
     * 	 * \param pt 需要旋转的点
     * 	 * \param cos  弧度的cos值
     * 	 * \param sin  弧度的sin值
     * 	 * \param c 旋转的基点坐标
     * 	 * \return 返回旋转之后的点
     */
    rotatedPoint(pt: mxPoint, cos: number, sin: number, c: mxPoint): mxPoint;
    appPath(): string;
    /**
     * * \brief 角度转弧度;
     * 	 * \param angle 角度值
     * 	 * \return 返回弧度值;
     */
    toRadians(angle: number): number;
    reversePortConstraints(constraint: number): number;
    /**
     * * \brief 两条线相交判断;
     * 	 * \param x0
     * 	 * \param y0
     * 	 * \param x1
     * 	 * \param y1
     * 	 * \param x2
     * 	 * \param y2
     * 	 * \param x3
     * 	 * \param y3
     * 	 * \return
     */
    intersection(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): mxPoint;
    /**
     * * \brief 点到线段的距离;
     * 	 * \param x1 第一条线的X
     * 	 * \param y1 第一条线的Y
     * 	 * \param x2 第二条线的X
     * 	 * \param y2 第二条线的Y
     * 	 * \param px 点的x值
     * 	 * \param py 点的y值
     * 	 * \return 返回距离的平方;
     */
    ptSegmentDistSqure(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number;
    getAlignmentAsPoint(align: EmbindString, valign: EmbindString): mxPoint;
    variantToObject(val: mxVariant): mxIObject | null;
    distance(p: mxPoint, startPoint: mxPoint, endPoint: mxPoint, is_extended: boolean): number;
    isZero(val: number): boolean;
    getPointAtMultiSegment(nodes: mxPoints, index: number): mxPoint;
    /**
     * * \brief
     * 	 * \param rect 获取一个矩形经过xuanz 之后的外包
     * 	 * \param rotation 旋转角度值;
     * 	 * \return
     */
    getBoundingBox(rect: mxRect, rotation: number): mxRect;
    variantToRect(val: mxVariant): mxRect;
  };
  mxRect: {
    new(): mxRect;
    new(_0: number, _1: number, _2: number, _3: number): mxRect;
    new(_0: mxPoint, _1: mxPoint): mxRect;
    fromCenter(center: mxPoint, distance: number): mxRect;
  };
  mxPath: {
    createObject(): mxPath | null;
  };
  mxICanvas: {};
  ExportOptions: {
    new(): ExportOptions;
  };
  mxAbstractDatabase: {};
  mxEvent: {
    new(_0: EventType): mxEvent;
  };
  mxInputEvent: {
    new(_0: EventType, _1: KeyboardModifiers): mxInputEvent;
    new(_0: EventType): mxInputEvent;
  };
  KeyManager: {
    instance(): KeyManager | null;
  };
  mxMouseEvent: {
    new(_0: EventType, _1: mxPoint, _2: MouseButton, _3: MouseButtons, _4: KeyboardModifiers): mxMouseEvent;
    new(_0: EventType, _1: mxPoint, _2: mxPoint, _3: MouseButton, _4: MouseButtons, _5: KeyboardModifiers): mxMouseEvent;
    new(_0: EventType, _1: mxPoint, _2: mxPoint, _3: mxPoint, _4: MouseButton, _5: MouseButtons, _6: KeyboardModifiers): mxMouseEvent;
    toMouseEvent(mouse_event: mxEvent | null): mxMouseEvent | null;
  };
  mxWheelEvent: {
    new(_0: mxPoint, _1: number, _2: MouseButtons, _3: KeyboardModifiers): mxWheelEvent;
    new(_0: mxPoint, _1: number, _2: MouseButtons, _3: KeyboardModifiers, _4: Orientation): mxWheelEvent;
  };
  mxKeyEvent: {
    new(_0: EventType, _1: number, _2: KeyboardModifiers, _3: EmbindString, _4: boolean, _5: number): mxKeyEvent;
    new(_0: EventType, _1: number, _2: KeyboardModifiers, _3: EmbindString, _4: boolean): mxKeyEvent;
    new(_0: EventType, _1: number, _2: KeyboardModifiers, _3: EmbindString): mxKeyEvent;
    new(_0: EventType, _1: number, _2: KeyboardModifiers): mxKeyEvent;
    toKeyEvent(mouse_event: mxEvent | null): mxKeyEvent | null;
  };
  mxMoveEvent: {
    new(_0: mxPoint, _1: mxPoint): mxMoveEvent;
  };
  KeyboardModifiers: {
    new(_0: number): KeyboardModifiers;
    new(): KeyboardModifiers;
  };
  MouseButtons: {
    new(_0: number): MouseButtons;
    new(): MouseButtons;
  };
  mxEventObject: {
    createObject(event_name: EmbindString): mxEventObject | null;
  };
  mxCanvasEventObject: {
    createObject(event_name: EmbindString, canvas: mxICanvas | null): mxCanvasEventObject | null;
  };
  mxCommandEventObject: {
    createObject(event_name: EmbindString, command_name: EmbindString): mxCommandEventObject | null;
  };
  mxInputEventObject: {
    new(_0: EmbindString, _1: mxEvent | null): mxInputEventObject;
    createObject(event_name: EmbindString, event: mxEvent | null): mxInputEventObject | null;
  };
  mxIEventListener: {
    new(): mxIEventListener;
    implement(_0: any): SwigDirector_mxIEventListener;
    extend(_0: EmbindString, _1: any): any;
  };
  SwigDirector_mxIEventListener: {};
  mxEventSource: {
    new(): mxEventSource;
    implement(_0: any): SwigDirector_mxEventSource;
    extend(_0: EmbindString, _1: any): any;
  };
  SwigDirector_mxEventSource: {};
  mxViewEventObject: {
    createObject(map: mxCadMap | null, event_name: EmbindString): mxViewEventObject | null;
  };
  mxShapesEventObject: {
    createObject(map: mxCadMap | null, event_name: EmbindString, cells: mxShapes): mxShapesEventObject | null;
  };
  IHandledCadObject: {
    new(): IHandledCadObject;
  };
  mxIShape: {};
  mxCurveShape: {};
  LinetypeDash: {
    new(): LinetypeDash;
  };
  mxLineType: {
    /**
     * * @brief 创建线型模式对象
     *      * @param metric 是否使用公制单位
     *      * @param name 线型的名称
     *      * @param description 线型的描述
     *      * @return 创建好的线型模式对象
     */
    createObject(metric: boolean, name: EmbindString, description: EmbindString): mxLineType | null;
  };
  mxDimStyle: {
    new(): mxDimStyle;
    createObject(name: EmbindString): mxDimStyle | null;
  };
  mxLayer: {
    /**
     * * @brief 创建 mxLayer 对象的静态方法
     *      * @param layer_name 层的名称
     *      * @return 返回创建的 mxLayer 对象
     */
    createObject(layer_name: EmbindString): mxLayer | null;
  };
  mxTextStyles: {
    new(): mxTextStyles;
  };
  mxDimStyles: {
    new(): mxDimStyles;
  };
  mxPatterns: {
    new(): mxPatterns;
  };
  LayoutSpaceInfos: {
    new(): LayoutSpaceInfos;
  };
  SerializeOptions: {
    new(_0: number): SerializeOptions;
    new(): SerializeOptions;
  };
  UCS: {
    new(): UCS;
  };
  ViewPortTableRecord: {
    new(): ViewPortTableRecord;
  };
  LayoutSpaceInfo: {
    new(): LayoutSpaceInfo;
  };
  mxISelectionCallback: {
    new(): mxISelectionCallback;
  };
  mxDwgDatabase: {
    /**
     * * @brief 创建mxDwgDatabase对象的静态方法。
     * 	 * @return mxDwgDatabase对象。
     */
    createObject(): mxDwgDatabase | null;
    serializeVersion(): string;
  };
  TextEditorCaretResult: {
    new(): TextEditorCaretResult;
  };
  mxTextShape: {
    /**
     * * @brief 创建一个 mxTextShape 对象。
     *      * @return mxTextShape 对象的智能指针。
     */
    createObject(): mxTextShape | null;
    createObject(p: mxPoint): mxTextShape | null;
  };
  mxAttributeDefinition: {
    createObject(): mxAttributeDefinition | null;
  };
  mxAttribute: {
    createObject(): mxAttribute | null;
  };
  MTextEditorCaretResult: {
    new(): MTextEditorCaretResult;
  };
  mxMTextShape: {
    new(): mxMTextShape;
    /** 编辑器换行符 \\n -> MText 段落符 \\P */
    editorTextToContents(editorText: EmbindString): string;
    /** MText 段落符 \\P -> 编辑器换行符 \\n */
    contentsToEditorText(contents: EmbindString): string;
  };
  mxTextStyle: {
    new(): mxTextStyle;
    /** * @brief 是否使用本地shx字体; */
    isUseLocalFont(): boolean;
    setUseLocalFont(is_use_local: boolean): void;
    /**
     * * @brief 创建一个 mxTextStyle 对象
     *      * @param style_name 样式名称
     *      * @return mxTextStyle 对象
     */
    createObject(style_name: EmbindString): mxTextStyle | null;
  };
  mxEllipseShape: {
    createObject(): mxEllipseShape | null;
    createObject(center_pos: mxPoint, major_point: mxPoint, minor_point: mxPoint, start_param: number, end_param: number): mxEllipseShape | null;
    calibrateAngle(val: number, input: number): number;
    paramToAngle(ratio: number, param: number): number;
    paramFromAngle(ratio: number, angle: number): number;
  };
  mxLineShape: {
    /**
     * * @brief 创建一个 mxLineShape 对象
     *      * @return mxLineShape 对象
     */
    createObject(): mxLineShape | null;
    /**
     * * @brief 使用起点和终点创建 mxLineShape 对象
     *      * @param start_point 起点
     *      * @param end_point 终点
     *      * @return mxLineShape 对象
     */
    createObject(start_point: mxPoint, end_point: mxPoint): mxLineShape | null;
    /**
     * * @brief 创建一个与给定角度和距离的线形状
     *      * @param startPoint 起点
     *      * @param angle 角度
     *      * @param distance 距离
     *      * @return mxLineShape 对象
     */
    createAngle(startPoint: mxPoint, angle: number, distance: number): mxLineShape | null;
  };
  mxArcShape: {
    /**
     * * @brief 创建mxArcShape对象的静态方法。
     *      * @return mxArcShape对象
     */
    createObject(): mxArcShape | null;
    createObject(center_pos: mxPoint, radius: number, start_angle: number, end_angle: number): mxArcShape | null;
    /**
     * * @brief 从三个点创建一个弧形对象。
     *      * @param start_point 起始点
     *      * @param center_point 中心点
     *      * @param end_point 结束点
     *      * @return 创建的弧形对象
     */
    createFrom3Points(start_point: mxPoint, center_point: mxPoint, end_point: mxPoint): mxArcShape | null;
    /**
     * * @brief 从两个点和一个凸度创建弧形对象。
     *      * @param startPoint 起始点
     *      * @param endPoint 结束点
     *      * @param bulge 凸度
     *      * @return 创建的弧形对象
     */
    createFrom2PBulge(startPoint: mxPoint, endPoint: mxPoint, bulge: number): mxArcShape | null;
  };
  mxBlockRecord: {
    createObject(): mxBlockRecord | null;
    newShape(type_name: EmbindString): mxIShape | null;
    generateRandomBlockName(): string;
  };
  mxCircleShape: {
    /**
     * * @brief 静态方法，用于创建圆形状对象。
     *      * @return 创建的 mxCircleShape 对象。
     */
    createObject(): mxCircleShape | null;
    /**
     * * @brief 静态方法，根据圆心位置和半径创建圆形状对象。
     *      * @param center_pos 圆心位置。
     *      * @param radius 圆的半径。
     *      * @return 创建的 mxCircleShape 对象。
     */
    createObject(center_pos: mxPoint, radius: number): mxCircleShape | null;
    /**
     * * @brief 静态方法，根据 3 个点创建圆形状对象。
     *      * @param p1 第一个点。
     *      * @param p2 第二个点。
     *      * @param p3 第三个点。
     *      * @return 创建的 mxCircleShape 对象。
     */
    createFrom3Points(p1: mxPoint, p2: mxPoint, p3: mxPoint): mxCircleShape | null;
    /**
     * * @brief 静态方法，根据 2 个点创建圆形状对象。
     *      * @param p1 第一个点。
     *      * @param p2 第二个点。
     *      * @return 创建的 mxCircleShape 对象。
     */
    createFrom2Points(p1: mxPoint, p2: mxPoint): mxCircleShape | null;
  };
  mxPointShape: {
    createObject(): mxPointShape | null;
    createObject(position: mxPoint): mxPointShape | null;
  };
  mxPolylineShape: {
    /**
     * * @brief     创建 mxPolylineShape 的静态工厂方法
     *      * @return mxObject<mxPolylineShape>  新创建的形状对象
     */
    createObject(): mxPolylineShape | null;
  };
  XDAttributes: {
    new(): XDAttributes;
  };
  mxBlockReferenceShape: {
    /**
     * * @brief 创建一个mxBlockShape对象。
     *      * @return mxObject<mxBlockShape> 新创建的形状对象。
     */
    createObject(database: mxDwgDatabase | null): mxBlockReferenceShape | null;
  };
  mxMInsertBlock: {
    createObject(database: mxDwgDatabase | null): mxMInsertBlock | null;
  };
  mxPathArrayBlock: {
    createObject(database: mxDwgDatabase | null): mxPathArrayBlock | null;
  };
  mxTableCellStyle: {
    new(): mxTableCellStyle;
  };
  mxTableStyle: {
    new(): mxTableStyle;
    title(): string;
    header(): string;
    data(): string;
  };
  mxTableMergeRegion: {
    new(): mxTableMergeRegion;
    new(_0: number, _1: number, _2: number, _3: number): mxTableMergeRegion;
  };
  mxTableCellData: {
    new(): mxTableCellData;
  };
  mxTableShape: {
    createObject(): mxTableShape | null;
    createObject(database: mxDwgDatabase | null): mxTableShape | null;
  };
  mxMLineShape: {
    createObject(): mxMLineShape | null;
  };
  mxDimensionShape: {
    createDimension(dimtype: DimensionType): mxDimensionShape | null;
  };
  mxDimAlignedShape: {
    new(_0: mxPoint): mxDimAlignedShape;
    createObject(point: mxPoint): mxDimAlignedShape | null;
  };
  mxDimRotatedShape: {
    createObject(point: mxPoint): mxDimRotatedShape | null;
  };
  mxDimAngularShape: {};
  mxDimAngular2LShape: {
    createObject(point: mxPoint): mxDimAngular2LShape | null;
  };
  mxDimAngular3PShape: {
    createObject(point: mxPoint): mxDimAngular3PShape | null;
  };
  mxImageShape: {
    createObject(): mxImageShape | null;
    imageSize(file_name: EmbindString): mxSizeF;
  };
  mxHatchShape: {
    /**
     * * @brief 创建一个新的mxHatchShape对象
     *      * @return mxHatchShape对象
     */
    createObject(): mxHatchShape | null;
    createObject(vertices: mxPoints): mxHatchShape | null;
    removeScaleAndRotation(pat: mxPattern | null, scale: number, angle: number, basePt: mxPoint): void;
    applyScaleAndRotation(pat: mxPattern | null, basePt: mxPoint, scale: number, angle: number): void;
  };
  mxPatternLine: {
    new(): mxPatternLine;
    /**
     * * @brief 创建 mxPatternLine 对象的静态方法。
     *      * @return 返回 mxPatternLine 对象的智能指针
     */
    createObject(): mxPatternLine | null;
  };
  mxPattern: {
    new(): mxPattern;
    /**
     * * @brief 创建 mxPattern 对象的静态方法。
     *      * @return 返回 mxPattern 对象的智能指针
     */
    createObject(): mxPattern | null;
  };
  mxGraphCallback: {
    new(): mxGraphCallback;
    implement(_0: any): SwigDirector_mxGraphCallback;
    extend(_0: EmbindString, _1: any): any;
  };
  SwigDirector_mxGraphCallback: {};
  mxApplicationCallback: {
    new(): mxApplicationCallback;
    implement(_0: any): SwigDirector_mxApplicationCallback;
    extend(_0: EmbindString, _1: any): any;
  };
  SwigDirector_mxApplicationCallback: {};
  mxApplication: {
    instance(): mxApplication | null;
  };
  mxCadMap: {
    createObject(): mxCadMap | null;
  };
  mxDynamicInputFieldDesc: {
    new(): mxDynamicInputFieldDesc;
    makeLinear(fieldId: EmbindString, start: mxPoint, end: mxPoint, value: number, tabOrder: number): mxDynamicInputFieldDesc;
    buildPolarFields(basePoint: mxPoint, cursor: mxPoint, showAngle: boolean): mxDynamicInputFieldDescList;
  };
  mxDynamicInputFieldDescList: {
    new(): mxDynamicInputFieldDescList;
  };
  CommandFlags: {
    new(_0: number): CommandFlags;
    new(): CommandFlags;
  };
  mxCommand: {
    new(): mxCommand;
    implement(_0: any): SwigDirector_mxCommand;
    extend(_0: EmbindString, _1: any): any;
  };
  SwigDirector_mxCommand: {};
  mxCommandCallback: {
    new(): mxCommandCallback;
  };
  ResultValue: {
    new(): ResultValue;
    new(_0: CommandStatus, _1: mxVariant): ResultValue;
  };
  mxCommandKeywordOption: {
    new(): mxCommandKeywordOption;
    new(_0: EmbindString, _1: EmbindString): mxCommandKeywordOption;
  };
  mxCommandKeywordOptions: {
    new(): mxCommandKeywordOptions;
  };
  mxCommandDesc: {
    new(): mxCommandDesc;
    parseKeywordOptions(str: EmbindString): mxCommandKeywordOptions;
  };
  mxCommandFactory: {
    instance(): mxCommandFactory | null;
  };
  SnapModes: {
    new(_0: number): SnapModes;
    new(): SnapModes;
  };
  mxSnapSettings: {
    instance(): mxSnapSettings | null;
  };
  mxSnapPoint: {
    new(): mxSnapPoint;
    new(_0: number, _1: number): mxSnapPoint;
    fromPoint(point: mxPoint): mxSnapPoint;
  };
  mxSnapAuto: {
    createObject(graph: mxCadMap | null): mxSnapAuto | null;
  };
  WorkPlaneGrid: {
    createObject(map: mxCadMap | null): WorkPlaneGrid | null;
  };
  JsModule: {
    new(): JsModule;
    initApp(callback: any): Promise<void>;
    initFonts(font_data: EmbindString): Promise<void>;
  };
  Initialization: {Uninitialized: InitializationValue<0>};
  CaseSensitivity: {CaseInsensitive: CaseSensitivityValue<0>, CaseSensitive: CaseSensitivityValue<1>};
  Type: {Bool: TypeValue<1>, Int: TypeValue<2>, UInt: TypeValue<3>, LongLong: TypeValue<4>, ULongLong: TypeValue<5>, Double: TypeValue<6>, Char: TypeValue<7>, VariantMap: TypeValue<8>, VariantList: TypeValue<9>, String: TypeValue<10>, StringList: TypeValue<11>, ByteArray: TypeValue<12>, Date: TypeValue<14>, Time: TypeValue<15>, DateTime: TypeValue<16>, Size: TypeValue<25>, Point: TypeValue<26>, UUID: TypeValue<30>, VoidPtr: TypeValue<31>, Long: TypeValue<32>, Short: TypeValue<33>, ULong: TypeValue<35>, UShort: TypeValue<36>, UChar: TypeValue<37>, Float: TypeValue<38>, SChar: TypeValue<40>, Color: TypeValue<67>, Object: TypeValue<68>, Invalid: TypeValue<0>, User: TypeValue<1024>};
  AspectRatioMode: {IgnoreAspectRatio: AspectRatioModeValue<0>, KeepAspectRatio: AspectRatioModeValue<1>, KeepAspectRatioByExpanding: AspectRatioModeValue<2>};
  ColorMethod: {ByLayer: ColorMethodValue<0>, ByBlock: ColorMethodValue<1>, ByColor: ColorMethodValue<2>, ByIndex: ColorMethodValue<3>, ByForeground: ColorMethodValue<4>};
  transparencyMethod: {kByLayer: transparencyMethodValue<0>, kByBlock: transparencyMethodValue<1>, kByAlpha: transparencyMethodValue<2>, kErrorValue: transparencyMethodValue<3>};
  PointFlag: {Invalid: PointFlagValue<-1>, NoFlags: PointFlagValue<0>, Secondary: PointFlagValue<1>, Tertiary: PointFlagValue<2>, Center: PointFlagValue<4>, Start: PointFlagValue<8>, End: PointFlagValue<16>, Parallel: PointFlagValue<32>};
  ImageFormat: {Format_Invalid: ImageFormatValue<0>, Format_Mono: ImageFormatValue<1>, Format_MonoLSB: ImageFormatValue<2>, Format_Indexed8: ImageFormatValue<3>, Format_RGB32: ImageFormatValue<4>, Format_ARGB32: ImageFormatValue<5>, Format_ARGB32_Premultiplied: ImageFormatValue<6>, Format_RGB16: ImageFormatValue<7>, Format_ARGB8565_Premultiplied: ImageFormatValue<8>, Format_RGB666: ImageFormatValue<9>, Format_ARGB6666_Premultiplied: ImageFormatValue<10>, Format_RGB555: ImageFormatValue<11>, Format_ARGB8555_Premultiplied: ImageFormatValue<12>, Format_RGB888: ImageFormatValue<13>, Format_RGB444: ImageFormatValue<14>, Format_ARGB4444_Premultiplied: ImageFormatValue<15>, Format_RGBX8888: ImageFormatValue<16>, Format_RGBA8888: ImageFormatValue<17>, Format_RGBA8888_Premultiplied: ImageFormatValue<18>, Format_BGR30: ImageFormatValue<19>, Format_A2BGR30_Premultiplied: ImageFormatValue<20>, Format_RGB30: ImageFormatValue<21>, Format_A2RGB30_Premultiplied: ImageFormatValue<22>, Format_Alpha8: ImageFormatValue<23>, Format_Grayscale8: ImageFormatValue<24>, NImageFormats: ImageFormatValue<25>};
  mxCursorType: {DEFAULT_CURSOR: mxCursorTypeValue<0>, WAIT_CURSOR: mxCursorTypeValue<1>, SizeFDiagCursor: mxCursorTypeValue<2>, SizeBDiagCursor: mxCursorTypeValue<3>, SizeHorCursor: mxCursorTypeValue<4>, SizeVerCursor: mxCursorTypeValue<5>, SizeAllCursor: mxCursorTypeValue<6>, HAND_CURSOR: mxCursorTypeValue<7>, EdgeColResize: mxCursorTypeValue<8>, EdgeRowResize: mxCursorTypeValue<9>};
  StrokeType: {kStroke: StrokeTypeValue<0>, kFill: StrokeTypeValue<1>};
  StoreType: {StoreSvg: StoreTypeValue<0>, StorePDF: StoreTypeValue<1>, StorePng: StoreTypeValue<2>};
  DwgVersion: {Dwg2000: DwgVersionValue<0>, Dwg2004: DwgVersionValue<1>, Dwg2007: DwgVersionValue<2>, Dwg2010: DwgVersionValue<3>, Dwg2013: DwgVersionValue<4>, Dwg2018: DwgVersionValue<5>};
  DwgSaveType: {kDwg: DwgSaveTypeValue<0>, kDxf: DwgSaveTypeValue<1>};
  UnitsValue: {kUnitsUndefined: UnitsValueValue<0>, kUnitsInches: UnitsValueValue<1>, kUnitsFeet: UnitsValueValue<2>, kUnitsMiles: UnitsValueValue<3>, kUnitsMillimeters: UnitsValueValue<4>, kUnitsCentimeters: UnitsValueValue<5>, kUnitsMeters: UnitsValueValue<6>, kUnitsKilometers: UnitsValueValue<7>, kUnitsMicroinches: UnitsValueValue<8>, kUnitsMils: UnitsValueValue<9>, kUnitsYards: UnitsValueValue<10>, kUnitsAngstroms: UnitsValueValue<11>, kUnitsNanometers: UnitsValueValue<12>, kUnitsMicrons: UnitsValueValue<13>, kUnitsDecimeters: UnitsValueValue<14>, kUnitsDekameters: UnitsValueValue<15>, kUnitsHectometers: UnitsValueValue<16>, kUnitsGigameters: UnitsValueValue<17>, kUnitsAstronomical: UnitsValueValue<18>, kUnitsLightYears: UnitsValueValue<19>, kUnitsParsecs: UnitsValueValue<20>, kUnitsUSSurveyFeet: UnitsValueValue<21>, kUnitsUSSurveyInch: UnitsValueValue<22>, kUnitsUSSurveyYard: UnitsValueValue<23>, kUnitsUSSurveyMile: UnitsValueValue<24>, kUnitsMax: UnitsValueValue<24>};
  KeyboardModifier: {NoModifier: KeyboardModifierValue<0>, ShiftModifier: KeyboardModifierValue<33554432>, ControlModifier: KeyboardModifierValue<67108864>, AltModifier: KeyboardModifierValue<134217728>, MetaModifier: KeyboardModifierValue<268435456>, KeypadModifier: KeyboardModifierValue<536870912>, GroupSwitchModifier: KeyboardModifierValue<1073741824>};
  MouseButton: {NoButton: MouseButtonValue<0>, AllButtons: MouseButtonValue<134217727>, LeftButton: MouseButtonValue<1>, RightButton: MouseButtonValue<2>, MidButton: MouseButtonValue<4>, MiddleButton: MouseButtonValue<4>, BackButton: MouseButtonValue<8>, XButton1: MouseButtonValue<8>, ExtraButton1: MouseButtonValue<8>, ForwardButton: MouseButtonValue<16>, XButton2: MouseButtonValue<16>, ExtraButton2: MouseButtonValue<16>, TaskButton: MouseButtonValue<32>, ExtraButton3: MouseButtonValue<32>, ExtraButton4: MouseButtonValue<64>, ExtraButton5: MouseButtonValue<128>, ExtraButton6: MouseButtonValue<256>, ExtraButton7: MouseButtonValue<512>, ExtraButton8: MouseButtonValue<1024>, ExtraButton9: MouseButtonValue<2048>, ExtraButton10: MouseButtonValue<4096>, ExtraButton11: MouseButtonValue<8192>, ExtraButton12: MouseButtonValue<16384>, ExtraButton13: MouseButtonValue<32768>, ExtraButton14: MouseButtonValue<65536>, ExtraButton15: MouseButtonValue<131072>, ExtraButton16: MouseButtonValue<262144>, ExtraButton17: MouseButtonValue<524288>, ExtraButton18: MouseButtonValue<1048576>, ExtraButton19: MouseButtonValue<2097152>, ExtraButton20: MouseButtonValue<4194304>, ExtraButton21: MouseButtonValue<8388608>, ExtraButton22: MouseButtonValue<16777216>, ExtraButton23: MouseButtonValue<33554432>, ExtraButton24: MouseButtonValue<67108864>};
  EventType: {None: EventTypeValue<0>, Timer: EventTypeValue<1>, MouseButtonPress: EventTypeValue<2>, MouseButtonRelease: EventTypeValue<3>, MouseButtonDblClick: EventTypeValue<4>, MouseMove: EventTypeValue<5>, KeyPress: EventTypeValue<6>, KeyRelease: EventTypeValue<7>, FocusIn: EventTypeValue<8>, FocusOut: EventTypeValue<9>, FocusAboutToChange: EventTypeValue<23>, Enter: EventTypeValue<10>, Leave: EventTypeValue<11>, Paint: EventTypeValue<12>, Move: EventTypeValue<13>, Resize: EventTypeValue<14>, Create: EventTypeValue<15>, Destroy: EventTypeValue<16>, Show: EventTypeValue<17>, Hide: EventTypeValue<18>, Close: EventTypeValue<19>, Wheel: EventTypeValue<31>, TouchDown: EventTypeValue<194>, TouchMove: EventTypeValue<195>, TouchUp: EventTypeValue<196>, TouchPointerDown: EventTypeValue<197>, TouchPointerUp: EventTypeValue<198>, UserEvent: EventTypeValue<1024>};
  Orientation: {Horizontal: OrientationValue<1>, Vertical: OrientationValue<2>};
  ScrollPhase: {ScrollBegin: ScrollPhaseValue<1>, ScrollUpdate: ScrollPhaseValue<2>, ScrollEnd: ScrollPhaseValue<3>};
  FocusReason: {MouseFocusReason: FocusReasonValue<0>, TabFocusReason: FocusReasonValue<1>, BacktabFocusReason: FocusReasonValue<2>, ActiveWindowFocusReason: FocusReasonValue<3>, PopupFocusReason: FocusReasonValue<4>, ShortcutFocusReason: FocusReasonValue<5>, MenuBarFocusReason: FocusReasonValue<6>, OtherFocusReason: FocusReasonValue<7>};
  Key: {Key_Escape: KeyValue<16777216>, Key_Tab: KeyValue<16777217>, Key_Backtab: KeyValue<16777218>, Key_Backspace: KeyValue<16777219>, Key_Return: KeyValue<16777220>, Key_Enter: KeyValue<16777221>, Key_Insert: KeyValue<16777222>, Key_Delete: KeyValue<16777223>, Key_Pause: KeyValue<16777224>, Key_Print: KeyValue<16777225>, Key_SysReq: KeyValue<16777226>, Key_Clear: KeyValue<16777227>, Key_Home: KeyValue<16777232>, Key_End: KeyValue<16777233>, Key_Left: KeyValue<16777234>, Key_Up: KeyValue<16777235>, Key_Right: KeyValue<16777236>, Key_Down: KeyValue<16777237>, Key_PageUp: KeyValue<16777238>, Key_PageDown: KeyValue<16777239>, Key_Shift: KeyValue<16777248>, Key_Control: KeyValue<16777249>, Key_Meta: KeyValue<16777250>, Key_Alt: KeyValue<16777251>, Key_AltGr: KeyValue<16781571>, Key_CapsLock: KeyValue<16777252>, Key_NumLock: KeyValue<16777253>, Key_ScrollLock: KeyValue<16777254>, Key_F1: KeyValue<16777264>, Key_F2: KeyValue<16777265>, Key_F3: KeyValue<16777266>, Key_F4: KeyValue<16777267>, Key_F5: KeyValue<16777268>, Key_F6: KeyValue<16777269>, Key_F7: KeyValue<16777270>, Key_F8: KeyValue<16777271>, Key_F9: KeyValue<16777272>, Key_F10: KeyValue<16777273>, Key_F11: KeyValue<16777274>, Key_F12: KeyValue<16777275>, Key_F13: KeyValue<16777276>, Key_F14: KeyValue<16777277>, Key_F15: KeyValue<16777278>, Key_F16: KeyValue<16777279>, Key_F17: KeyValue<16777280>, Key_F18: KeyValue<16777281>, Key_F19: KeyValue<16777282>, Key_F20: KeyValue<16777283>, Key_F21: KeyValue<16777284>, Key_F22: KeyValue<16777285>, Key_F23: KeyValue<16777286>, Key_F24: KeyValue<16777287>, Key_F25: KeyValue<16777288>, Key_F26: KeyValue<16777289>, Key_F27: KeyValue<16777290>, Key_F28: KeyValue<16777291>, Key_F29: KeyValue<16777292>, Key_F30: KeyValue<16777293>, Key_F31: KeyValue<16777294>, Key_F32: KeyValue<16777295>, Key_F33: KeyValue<16777296>, Key_F34: KeyValue<16777297>, Key_F35: KeyValue<16777298>, Key_Super_L: KeyValue<16777299>, Key_Super_R: KeyValue<16777300>, Key_Menu: KeyValue<16777301>, Key_Hyper_L: KeyValue<16777302>, Key_Hyper_R: KeyValue<16777303>, Key_Help: KeyValue<16777304>, Key_Direction_L: KeyValue<16777305>, Key_Direction_R: KeyValue<16777312>, Key_Space: KeyValue<32>, Key_Any: KeyValue<32>, Key_Exclam: KeyValue<33>, Key_QuoteDbl: KeyValue<34>, Key_NumberSign: KeyValue<35>, Key_Dollar: KeyValue<36>, Key_Percent: KeyValue<37>, Key_Ampersand: KeyValue<38>, Key_Apostrophe: KeyValue<39>, Key_ParenLeft: KeyValue<40>, Key_ParenRight: KeyValue<41>, Key_Asterisk: KeyValue<42>, Key_Plus: KeyValue<43>, Key_Comma: KeyValue<44>, Key_Minus: KeyValue<45>, Key_Period: KeyValue<46>, Key_Slash: KeyValue<47>, Key_0: KeyValue<48>, Key_1: KeyValue<49>, Key_2: KeyValue<50>, Key_3: KeyValue<51>, Key_4: KeyValue<52>, Key_5: KeyValue<53>, Key_6: KeyValue<54>, Key_7: KeyValue<55>, Key_8: KeyValue<56>, Key_9: KeyValue<57>, Key_Colon: KeyValue<58>, Key_Semicolon: KeyValue<59>, Key_Less: KeyValue<60>, Key_Equal: KeyValue<61>, Key_Greater: KeyValue<62>, Key_Question: KeyValue<63>, Key_At: KeyValue<64>, Key_A: KeyValue<65>, Key_B: KeyValue<66>, Key_C: KeyValue<67>, Key_D: KeyValue<68>, Key_E: KeyValue<69>, Key_F: KeyValue<70>, Key_G: KeyValue<71>, Key_H: KeyValue<72>, Key_I: KeyValue<73>, Key_J: KeyValue<74>, Key_K: KeyValue<75>, Key_L: KeyValue<76>, Key_M: KeyValue<77>, Key_N: KeyValue<78>, Key_O: KeyValue<79>, Key_P: KeyValue<80>, Key_Q: KeyValue<81>, Key_R: KeyValue<82>, Key_S: KeyValue<83>, Key_T: KeyValue<84>, Key_U: KeyValue<85>, Key_V: KeyValue<86>, Key_W: KeyValue<87>, Key_X: KeyValue<88>, Key_Y: KeyValue<89>, Key_Z: KeyValue<90>, Key_BracketLeft: KeyValue<91>, Key_Backslash: KeyValue<92>, Key_BracketRight: KeyValue<93>, Key_AsciiCircum: KeyValue<94>, Key_Underscore: KeyValue<95>, Key_QuoteLeft: KeyValue<96>, Key_BraceLeft: KeyValue<123>, Key_Bar: KeyValue<124>, Key_BraceRight: KeyValue<125>, Key_AsciiTilde: KeyValue<126>, Key_nobreakspace: KeyValue<160>, Key_exclamdown: KeyValue<161>, Key_cent: KeyValue<162>, Key_sterling: KeyValue<163>, Key_currency: KeyValue<164>, Key_yen: KeyValue<165>, Key_brokenbar: KeyValue<166>, Key_section: KeyValue<167>, Key_diaeresis: KeyValue<168>, Key_copyright: KeyValue<169>, Key_ordfeminine: KeyValue<170>, Key_guillemotleft: KeyValue<171>, Key_notsign: KeyValue<172>, Key_hyphen: KeyValue<173>, Key_registered: KeyValue<174>, Key_macron: KeyValue<175>, Key_degree: KeyValue<176>, Key_plusminus: KeyValue<177>, Key_twosuperior: KeyValue<178>, Key_threesuperior: KeyValue<179>, Key_acute: KeyValue<180>, Key_mu: KeyValue<181>, Key_paragraph: KeyValue<182>, Key_periodcentered: KeyValue<183>, Key_cedilla: KeyValue<184>, Key_onesuperior: KeyValue<185>, Key_masculine: KeyValue<186>, Key_guillemotright: KeyValue<187>, Key_onequarter: KeyValue<188>, Key_onehalf: KeyValue<189>, Key_threequarters: KeyValue<190>, Key_questiondown: KeyValue<191>, Key_Agrave: KeyValue<192>, Key_Aacute: KeyValue<193>, Key_Acircumflex: KeyValue<194>, Key_Atilde: KeyValue<195>, Key_Adiaeresis: KeyValue<196>, Key_Aring: KeyValue<197>, Key_AE: KeyValue<198>, Key_Ccedilla: KeyValue<199>, Key_Egrave: KeyValue<200>, Key_Eacute: KeyValue<201>, Key_Ecircumflex: KeyValue<202>, Key_Ediaeresis: KeyValue<203>, Key_Igrave: KeyValue<204>, Key_Iacute: KeyValue<205>, Key_Icircumflex: KeyValue<206>, Key_Idiaeresis: KeyValue<207>, Key_ETH: KeyValue<208>, Key_Ntilde: KeyValue<209>, Key_Ograve: KeyValue<210>, Key_Oacute: KeyValue<211>, Key_Ocircumflex: KeyValue<212>, Key_Otilde: KeyValue<213>, Key_Odiaeresis: KeyValue<214>, Key_multiply: KeyValue<215>, Key_Ooblique: KeyValue<216>, Key_Ugrave: KeyValue<217>, Key_Uacute: KeyValue<218>, Key_Ucircumflex: KeyValue<219>, Key_Udiaeresis: KeyValue<220>, Key_Yacute: KeyValue<221>, Key_THORN: KeyValue<222>, Key_ssharp: KeyValue<223>, Key_division: KeyValue<247>, Key_ydiaeresis: KeyValue<255>, Key_Multi_key: KeyValue<16781600>, Key_Codeinput: KeyValue<16781623>, Key_SingleCandidate: KeyValue<16781628>, Key_MultipleCandidate: KeyValue<16781629>, Key_PreviousCandidate: KeyValue<16781630>, Key_Mode_switch: KeyValue<16781694>, Key_Kanji: KeyValue<16781601>, Key_Muhenkan: KeyValue<16781602>, Key_Henkan: KeyValue<16781603>, Key_Romaji: KeyValue<16781604>, Key_Hiragana: KeyValue<16781605>, Key_Katakana: KeyValue<16781606>, Key_Hiragana_Katakana: KeyValue<16781607>, Key_Zenkaku: KeyValue<16781608>, Key_Hankaku: KeyValue<16781609>, Key_Zenkaku_Hankaku: KeyValue<16781610>, Key_Touroku: KeyValue<16781611>, Key_Massyo: KeyValue<16781612>, Key_Kana_Lock: KeyValue<16781613>, Key_Kana_Shift: KeyValue<16781614>, Key_Eisu_Shift: KeyValue<16781615>, Key_Eisu_toggle: KeyValue<16781616>, Key_Hangul: KeyValue<16781617>, Key_Hangul_Start: KeyValue<16781618>, Key_Hangul_End: KeyValue<16781619>, Key_Hangul_Hanja: KeyValue<16781620>, Key_Hangul_Jamo: KeyValue<16781621>, Key_Hangul_Romaja: KeyValue<16781622>, Key_Hangul_Jeonja: KeyValue<16781624>, Key_Hangul_Banja: KeyValue<16781625>, Key_Hangul_PreHanja: KeyValue<16781626>, Key_Hangul_PostHanja: KeyValue<16781627>, Key_Hangul_Special: KeyValue<16781631>, Key_Dead_Grave: KeyValue<16781904>, Key_Dead_Acute: KeyValue<16781905>, Key_Dead_Circumflex: KeyValue<16781906>, Key_Dead_Tilde: KeyValue<16781907>, Key_Dead_Macron: KeyValue<16781908>, Key_Dead_Breve: KeyValue<16781909>, Key_Dead_Abovedot: KeyValue<16781910>, Key_Dead_Diaeresis: KeyValue<16781911>, Key_Dead_Abovering: KeyValue<16781912>, Key_Dead_Doubleacute: KeyValue<16781913>, Key_Dead_Caron: KeyValue<16781914>, Key_Dead_Cedilla: KeyValue<16781915>, Key_Dead_Ogonek: KeyValue<16781916>, Key_Dead_Iota: KeyValue<16781917>, Key_Dead_Voiced_Sound: KeyValue<16781918>, Key_Dead_Semivoiced_Sound: KeyValue<16781919>, Key_Dead_Belowdot: KeyValue<16781920>, Key_Dead_Hook: KeyValue<16781921>, Key_Dead_Horn: KeyValue<16781922>, Key_Back: KeyValue<16777313>, Key_Forward: KeyValue<16777314>, Key_Stop: KeyValue<16777315>, Key_Refresh: KeyValue<16777316>, Key_VolumeDown: KeyValue<16777328>, Key_VolumeMute: KeyValue<16777329>, Key_VolumeUp: KeyValue<16777330>, Key_BassBoost: KeyValue<16777331>, Key_BassUp: KeyValue<16777332>, Key_BassDown: KeyValue<16777333>, Key_TrebleUp: KeyValue<16777334>, Key_TrebleDown: KeyValue<16777335>, Key_MediaPlay: KeyValue<16777344>, Key_MediaStop: KeyValue<16777345>, Key_MediaPrevious: KeyValue<16777346>, Key_MediaNext: KeyValue<16777347>, Key_MediaRecord: KeyValue<16777348>, Key_MediaPause: KeyValue<16777349>, Key_MediaTogglePlayPause: KeyValue<16777350>, Key_HomePage: KeyValue<16777360>, Key_Favorites: KeyValue<16777361>, Key_Search: KeyValue<16777362>, Key_Standby: KeyValue<16777363>, Key_OpenUrl: KeyValue<16777364>, Key_LaunchMail: KeyValue<16777376>, Key_LaunchMedia: KeyValue<16777377>, Key_Launch0: KeyValue<16777378>, Key_Launch1: KeyValue<16777379>, Key_Launch2: KeyValue<16777380>, Key_Launch3: KeyValue<16777381>, Key_Launch4: KeyValue<16777382>, Key_Launch5: KeyValue<16777383>, Key_Launch6: KeyValue<16777384>, Key_Launch7: KeyValue<16777385>, Key_Launch8: KeyValue<16777386>, Key_Launch9: KeyValue<16777387>, Key_LaunchA: KeyValue<16777388>, Key_LaunchB: KeyValue<16777389>, Key_LaunchC: KeyValue<16777390>, Key_LaunchD: KeyValue<16777391>, Key_LaunchE: KeyValue<16777392>, Key_LaunchF: KeyValue<16777393>, Key_LaunchG: KeyValue<16777486>, Key_LaunchH: KeyValue<16777487>, Key_MonBrightnessUp: KeyValue<16777394>, Key_MonBrightnessDown: KeyValue<16777395>, Key_KeyboardLightOnOff: KeyValue<16777396>, Key_KeyboardBrightnessUp: KeyValue<16777397>, Key_KeyboardBrightnessDown: KeyValue<16777398>, Key_PowerOff: KeyValue<16777399>, Key_WakeUp: KeyValue<16777400>, Key_Eject: KeyValue<16777401>, Key_ScreenSaver: KeyValue<16777402>, Key_WWW: KeyValue<16777403>, Key_Memo: KeyValue<16777404>, Key_LightBulb: KeyValue<16777405>, Key_Shop: KeyValue<16777406>, Key_History: KeyValue<16777407>, Key_AddFavorite: KeyValue<16777408>, Key_HotLinks: KeyValue<16777409>, Key_BrightnessAdjust: KeyValue<16777410>, Key_Finance: KeyValue<16777411>, Key_Community: KeyValue<16777412>, Key_AudioRewind: KeyValue<16777413>, Key_BackForward: KeyValue<16777414>, Key_ApplicationLeft: KeyValue<16777415>, Key_ApplicationRight: KeyValue<16777416>, Key_Book: KeyValue<16777417>, Key_CD: KeyValue<16777418>, Key_Calculator: KeyValue<16777419>, Key_ToDoList: KeyValue<16777420>, Key_ClearGrab: KeyValue<16777421>, Key_Close: KeyValue<16777422>, Key_Copy: KeyValue<16777423>, Key_Cut: KeyValue<16777424>, Key_Display: KeyValue<16777425>, Key_DOS: KeyValue<16777426>, Key_Documents: KeyValue<16777427>, Key_Excel: KeyValue<16777428>, Key_Explorer: KeyValue<16777429>, Key_Game: KeyValue<16777430>, Key_Go: KeyValue<16777431>, Key_iTouch: KeyValue<16777432>, Key_LogOff: KeyValue<16777433>, Key_Market: KeyValue<16777434>, Key_Meeting: KeyValue<16777435>, Key_MenuKB: KeyValue<16777436>, Key_MenuPB: KeyValue<16777437>, Key_MySites: KeyValue<16777438>, Key_News: KeyValue<16777439>, Key_OfficeHome: KeyValue<16777440>, Key_Option: KeyValue<16777441>, Key_Paste: KeyValue<16777442>, Key_Phone: KeyValue<16777443>, Key_Calendar: KeyValue<16777444>, Key_Reply: KeyValue<16777445>, Key_Reload: KeyValue<16777446>, Key_RotateWindows: KeyValue<16777447>, Key_RotationPB: KeyValue<16777448>, Key_RotationKB: KeyValue<16777449>, Key_Save: KeyValue<16777450>, Key_Send: KeyValue<16777451>, Key_Spell: KeyValue<16777452>, Key_SplitScreen: KeyValue<16777453>, Key_Support: KeyValue<16777454>, Key_TaskPane: KeyValue<16777455>, Key_Terminal: KeyValue<16777456>, Key_Tools: KeyValue<16777457>, Key_Travel: KeyValue<16777458>, Key_Video: KeyValue<16777459>, Key_Word: KeyValue<16777460>, Key_Xfer: KeyValue<16777461>, Key_ZoomIn: KeyValue<16777462>, Key_ZoomOut: KeyValue<16777463>, Key_Away: KeyValue<16777464>, Key_Messenger: KeyValue<16777465>, Key_WebCam: KeyValue<16777466>, Key_MailForward: KeyValue<16777467>, Key_Pictures: KeyValue<16777468>, Key_Music: KeyValue<16777469>, Key_Battery: KeyValue<16777470>, Key_Bluetooth: KeyValue<16777471>, Key_WLAN: KeyValue<16777472>, Key_UWB: KeyValue<16777473>, Key_AudioForward: KeyValue<16777474>, Key_AudioRepeat: KeyValue<16777475>, Key_AudioRandomPlay: KeyValue<16777476>, Key_Subtitle: KeyValue<16777477>, Key_AudioCycleTrack: KeyValue<16777478>, Key_Time: KeyValue<16777479>, Key_Hibernate: KeyValue<16777480>, Key_View: KeyValue<16777481>, Key_TopMenu: KeyValue<16777482>, Key_PowerDown: KeyValue<16777483>, Key_Suspend: KeyValue<16777484>, Key_ContrastAdjust: KeyValue<16777485>, Key_TouchpadToggle: KeyValue<16777488>, Key_TouchpadOn: KeyValue<16777489>, Key_TouchpadOff: KeyValue<16777490>, Key_MicMute: KeyValue<16777491>, Key_Red: KeyValue<16777492>, Key_Green: KeyValue<16777493>, Key_Yellow: KeyValue<16777494>, Key_Blue: KeyValue<16777495>, Key_ChannelUp: KeyValue<16777496>, Key_ChannelDown: KeyValue<16777497>, Key_MediaLast: KeyValue<16842751>, Key_unknown: KeyValue<33554431>, Key_Call: KeyValue<17825796>, Key_Camera: KeyValue<17825824>, Key_CameraFocus: KeyValue<17825825>, Key_Context1: KeyValue<17825792>, Key_Context2: KeyValue<17825793>, Key_Context3: KeyValue<17825794>, Key_Context4: KeyValue<17825795>, Key_Flip: KeyValue<17825798>, Key_Hangup: KeyValue<17825797>, Key_No: KeyValue<16842754>, Key_Select: KeyValue<16842752>, Key_Yes: KeyValue<16842753>, Key_ToggleCallHangup: KeyValue<17825799>, Key_VoiceDial: KeyValue<17825800>, Key_LastNumberRedial: KeyValue<17825801>, Key_Execute: KeyValue<16908291>, Key_Printer: KeyValue<16908290>, Key_Play: KeyValue<16908293>, Key_Sleep: KeyValue<16908292>, Key_Zoom: KeyValue<16908294>, Key_Cancel: KeyValue<16908289>};
  From: {FromStart: FromValue<1>, FromEnd: FromValue<2>, FromAny: FromValue<3>, AlongPolyline: FromValue<4>};
  Side: {NoSide: SideValue<0>, LeftHand: SideValue<1>, RightHand: SideValue<2>, BothSides: SideValue<3>};
  Ending: {EndingStart: EndingValue<0>, EndingEnd: EndingValue<1>, EndingNone: EndingValue<2>};
  LineWeight: {kLnWt000: LineWeightValue<0>, kLnWt005: LineWeightValue<5>, kLnWt009: LineWeightValue<9>, kLnWt013: LineWeightValue<13>, kLnWt015: LineWeightValue<15>, kLnWt018: LineWeightValue<18>, kLnWt020: LineWeightValue<20>, kLnWt025: LineWeightValue<25>, kLnWt030: LineWeightValue<30>, kLnWt035: LineWeightValue<35>, kLnWt040: LineWeightValue<40>, kLnWt050: LineWeightValue<50>, kLnWt053: LineWeightValue<53>, kLnWt060: LineWeightValue<60>, kLnWt070: LineWeightValue<70>, kLnWt080: LineWeightValue<80>, kLnWt090: LineWeightValue<90>, kLnWt100: LineWeightValue<100>, kLnWt106: LineWeightValue<106>, kLnWt120: LineWeightValue<120>, kLnWt140: LineWeightValue<140>, kLnWt158: LineWeightValue<158>, kLnWt200: LineWeightValue<200>, kLnWt211: LineWeightValue<211>, kLnWtByLayer: LineWeightValue<-1>, kLnWtByBlock: LineWeightValue<-2>, kLnWtByLwDefault: LineWeightValue<-3>};
  ShapeType: {eNone: ShapeTypeValue<0>, eLine: ShapeTypeValue<1>, eRay: ShapeTypeValue<2>, eArc: ShapeTypeValue<3>, eCircle: ShapeTypeValue<4>, eEllipse: ShapeTypeValue<5>, ePolyline: ShapeTypeValue<6>, ePolygon: ShapeTypeValue<7>, eSpline: ShapeTypeValue<8>, eText: ShapeTypeValue<9>, eBlockReference: ShapeTypeValue<10>, eBlockRecord: ShapeTypeValue<11>, eImage: ShapeTypeValue<12>, eHatch: ShapeTypeValue<13>, eDimAligned: ShapeTypeValue<14>, eDimRotated: ShapeTypeValue<15>, eDimAngular2L: ShapeTypeValue<16>, eDimAngular3P: ShapeTypeValue<17>, eAttribute: ShapeTypeValue<18>, eMText: ShapeTypeValue<19>, eAttributeDefinition: ShapeTypeValue<20>, eDimRadial: ShapeTypeValue<21>, eDimDiametric: ShapeTypeValue<22>, eDimOrdinate: ShapeTypeValue<23>, eLeader: ShapeTypeValue<24>, eMLeader: ShapeTypeValue<25>, eTable: ShapeTypeValue<26>, eViewport: ShapeTypeValue<27>, eMInsertBlock: ShapeTypeValue<28>, ePathArrayBlock: ShapeTypeValue<29>, ePoint: ShapeTypeValue<30>, eMLine: ShapeTypeValue<31>, eFcf: ShapeTypeValue<32>, eRectangle: ShapeTypeValue<1000>, eEdge: ShapeTypeValue<1001>, eSwimlane: ShapeTypeValue<1002>};
  AlignResult: {kAlignOk: AlignResultValue<1>, kAlignFail: AlignResultValue<0>, kAlignTooDense: AlignResultValue<-1>};
  LineTypeShapeFlags: {LineTypeShapeFlagsNone: LineTypeShapeFlagsValue<0>, LineTypeShapeFlagsRotationIsAbsolute: LineTypeShapeFlagsValue<1>, LineTypeShapeFlagsText: LineTypeShapeFlagsValue<2>, LineTypeShapeFlagsShape: LineTypeShapeFlagsValue<4>};
  DimKey: {DimBlk: DimKeyValue<1>, DimBlk1: DimKeyValue<2>, DimBlk2: DimKeyValue<3>, DimAsz: DimKeyValue<4>, DimExe: DimKeyValue<5>, DimExo: DimKeyValue<6>, DimTxt: DimKeyValue<7>, DimDli: DimKeyValue<8>, DimGap: DimKeyValue<9>, DimTsz: DimKeyValue<10>, DimScale: DimKeyValue<11>, DimLunit: DimKeyValue<12>, DimJust: DimKeyValue<13>, DimTad: DimKeyValue<14>, DimZin: DimKeyValue<15>, DimAunit: DimKeyValue<16>, DimAdec: DimKeyValue<17>, DimDec: DimKeyValue<18>, DimAzin: DimKeyValue<19>, DimDsep: DimKeyValue<20>, DimTih: DimKeyValue<21>, DimToh: DimKeyValue<31>, DimTmove: DimKeyValue<22>, DimSoxd: DimKeyValue<23>, DimUpt: DimKeyValue<24>, DimTix: DimKeyValue<25>, DimClrd: DimKeyValue<26>, DimClrt: DimKeyValue<27>, DimClre: DimKeyValue<28>, DimTextdirection: DimKeyValue<30>, DimCen: DimKeyValue<32>, DimSD1: DimKeyValue<33>, DimSD2: DimKeyValue<34>, DimSE1: DimKeyValue<35>, DimSE2: DimKeyValue<36>, DimLFAC: DimKeyValue<37>, DimTxSty: DimKeyValue<38>, DimAtfit: DimKeyValue<39>, DimMove: DimKeyValue<40>, DimTofl: DimKeyValue<41>, DimTfillclr: DimKeyValue<42>, DimFXL: DimKeyValue<43>, DimFXLOn: DimKeyValue<44>, DimPost: DimKeyValue<45>, DimDle: DimKeyValue<46>, DimLWD: DimKeyValue<47>, DimLWE: DimKeyValue<48>, DimTol: DimKeyValue<49>, DimLim: DimKeyValue<50>, DimAlt: DimKeyValue<51>, DimSah: DimKeyValue<52>};
  SerializeOption: {NoIncludeShxFiles: SerializeOptionValue<1>};
  CommitFlag: {Add: CommitFlagValue<1>, Delete: CommitFlagValue<2>, Update: CommitFlagValue<3>, Nothing: CommitFlagValue<4>};
  TextVertMode: {kTextBase: TextVertModeValue<0>, kTextBottom: TextVertModeValue<1>, kTextVertMid: TextVertModeValue<2>, kTextTop: TextVertModeValue<3>};
  TextHorzMode: {kTextLeft: TextHorzModeValue<0>, kTextCenter: TextHorzModeValue<1>, kTextRight: TextHorzModeValue<2>, kTextAlign: TextHorzModeValue<3>, kTextMid: TextHorzModeValue<4>, kTextFit: TextHorzModeValue<5>};
  AttachmentPoint: {kTopLeft: AttachmentPointValue<1>, kTopCenter: AttachmentPointValue<2>, kTopRight: AttachmentPointValue<3>, kMiddleLeft: AttachmentPointValue<4>, kMiddleCenter: AttachmentPointValue<5>, kMiddleRight: AttachmentPointValue<6>, kBottomLeft: AttachmentPointValue<7>, kBottomCenter: AttachmentPointValue<8>, kBottomRight: AttachmentPointValue<9>, kBaseLeft: AttachmentPointValue<10>, kBaseCenter: AttachmentPointValue<11>, kBaseRight: AttachmentPointValue<12>, kBaseAlign: AttachmentPointValue<13>, kBottomAlign: AttachmentPointValue<14>, kMiddleAlign: AttachmentPointValue<15>, kTopAlign: AttachmentPointValue<16>, kBaseFit: AttachmentPointValue<17>, kBottomFit: AttachmentPointValue<18>, kMiddleFit: AttachmentPointValue<19>, kTopFit: AttachmentPointValue<20>, kBaseMid: AttachmentPointValue<21>, kBottomMid: AttachmentPointValue<22>, kMiddleMid: AttachmentPointValue<23>, kTopMid: AttachmentPointValue<24>};
  FlowDirection: {kLtoR: FlowDirectionValue<1>, kRtoL: FlowDirectionValue<2>, kTtoB: FlowDirectionValue<3>, kBtoT: FlowDirectionValue<4>, kByStyle: FlowDirectionValue<5>};
  StyleFlags: {StyleFlagsNone: StyleFlagsValue<0>, StyleFlagsIsShape: StyleFlagsValue<1>, StyleFlagsVerticalText: StyleFlagsValue<4>, StyleFlagsXrefDependent: StyleFlagsValue<16>, StyleFlagsXrefResolved: StyleFlagsValue<32>, StyleFlagsReferenced: StyleFlagsValue<64>};
  TextMirrorFlag: {TextMirrorFlagNone: TextMirrorFlagValue<0>, TextMirrorFlagBackward: TextMirrorFlagValue<2>, TextMirrorFlagUpsideDown: TextMirrorFlagValue<4>};
  BlockRecordTypeFlags: {None: BlockRecordTypeFlagsValue<0>, Anonymous: BlockRecordTypeFlagsValue<1>, XRef: BlockRecordTypeFlagsValue<4>, XRefOverlay: BlockRecordTypeFlagsValue<8>};
  PolylineType: {kPolyline: PolylineTypeValue<0>, k2dPolyline: PolylineTypeValue<1>, k3dPolyline: PolylineTypeValue<2>, kPolygon: PolylineTypeValue<3>, kWipeOut: PolylineTypeValue<4>};
  mxTableHAlign: {kTableHAlignLeft: mxTableHAlignValue<0>, kTableHAlignCenter: mxTableHAlignValue<1>, kTableHAlignRight: mxTableHAlignValue<2>};
  mxTableVAlign: {kTableVAlignTop: mxTableVAlignValue<0>, kTableVAlignCenter: mxTableVAlignValue<1>, kTableVAlignBottom: mxTableVAlignValue<2>};
  mxTableCellAlignment: {kTopLeft: mxTableCellAlignmentValue<1>, kTopCenter: mxTableCellAlignmentValue<2>, kTopRight: mxTableCellAlignmentValue<3>, kMiddleLeft: mxTableCellAlignmentValue<4>, kMiddleCenter: mxTableCellAlignmentValue<5>, kMiddleRight: mxTableCellAlignmentValue<6>, kBottomLeft: mxTableCellAlignmentValue<7>, kBottomCenter: mxTableCellAlignmentValue<8>, kBottomRight: mxTableCellAlignmentValue<9>};
  mxTableDirection: {kTableDirectionUp: mxTableDirectionValue<0>, kTableDirectionDown: mxTableDirectionValue<1>};
  mxMLineJustification: {kTop: mxMLineJustificationValue<0>, kZero: mxMLineJustificationValue<1>, kBottom: mxMLineJustificationValue<2>};
  DimensionType: {EntityDimension: DimensionTypeValue<0>, EntityDimLinear: DimensionTypeValue<1>, EntityDimAligned: DimensionTypeValue<2>, EntityDimRotated: DimensionTypeValue<3>, EntityDimRadial: DimensionTypeValue<4>, EntityDimDiametric: DimensionTypeValue<5>, EntityDimAngular: DimensionTypeValue<6>, EntityDimAngular2L: DimensionTypeValue<7>, EntityDimAngular3P: DimensionTypeValue<8>, EntityDimArcLength: DimensionTypeValue<9>, EntityDimOrdinate: DimensionTypeValue<10>};
  ImageType: {kImage: ImageTypeValue<0>, kSvg: ImageTypeValue<1>};
  HatchPatternType: {kUserDefined: HatchPatternTypeValue<0>, kPreDefined: HatchPatternTypeValue<1>, kCustomDefined: HatchPatternTypeValue<2>};
  DynamicInputFieldKind: {DynamicInputPolarDistance: DynamicInputFieldKindValue<0>, DynamicInputPolarAngle: DynamicInputFieldKindValue<1>, DynamicInputLinearDistance: DynamicInputFieldKindValue<2>, DynamicInputAngle: DynamicInputFieldKindValue<3>, DynamicInputNumber: DynamicInputFieldKindValue<4>};
  CommandFlag: {CommandNone: CommandFlagValue<0>, CommmandTransparent: CommandFlagValue<1>, CommandSnap: CommandFlagValue<2>, CommandSaveSelect: CommandFlagValue<4>, CommmandNoCommandLine: CommandFlagValue<8>, CommandDynamicInput: CommandFlagValue<16>, CommandDynamicInputDistanceOnly: CommandFlagValue<32>};
  CommandStatus: {eOK: CommandStatusValue<0>, eError: CommandStatusValue<1>, eDone: CommandStatusValue<2>, eCancel: CommandStatusValue<3>, eKeyWord: CommandStatusValue<4>};
  InputType: {None: InputTypeValue<0>, InputPoint: InputTypeValue<1>, InputNumber: InputTypeValue<2>, InputAngle: InputTypeValue<3>, InputDistance: InputTypeValue<4>, InputString: InputTypeValue<5>, InputSelection: InputTypeValue<6>, InputCanvasString: InputTypeValue<7>};
  DynamicInputStepMode: {DynamicInputStepDefault: DynamicInputStepModeValue<0>, DynamicInputStepWithAngle: DynamicInputStepModeValue<1>, DynamicInputStepDistanceOnly: DynamicInputStepModeValue<2>, DynamicInputStepOff: DynamicInputStepModeValue<3>};
  SnapMode: {ModeNone: SnapModeValue<0>, Intersections: SnapModeValue<1>, EndPoints: SnapModeValue<2>, MiddlePoints: SnapModeValue<4>, CenterPoints: SnapModeValue<8>, PointsOnEntity: SnapModeValue<16>, Grid: SnapModeValue<32>, Anchor: SnapModeValue<64>, Perpendicular: SnapModeValue<128>, SnapParallel: SnapModeValue<256>, SnapExtension: SnapModeValue<512>};
}

export type MainModule = WasmModule & typeof RuntimeExports & EmbindModule;
export default function MainModuleFactory (options?: unknown): Promise<MainModule>;
