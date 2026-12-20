import { BadRequestException, PipeTransform } from '@nestjs/common';

export class ParseIdPipe implements PipeTransform<string | undefined, number | undefined> {
  transform(value?: string) {
    if (value === undefined) return undefined;
    const num = Number(value);
    if (!Number.isInteger(num) || num < 1 || num > 2147483647) {
      throw new BadRequestException('Invalid id');
    }
    return num;
  }
}