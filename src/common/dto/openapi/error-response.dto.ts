import { ApiProperty } from '@nestjs/swagger';
import { ERROR_CODES } from '../../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../../constants/error-messages.constant.js';
import { FieldValidationErrorDto } from './field-validation-error.dto.js';
import { LocalizedMessageDto } from './localized-message.dto.js';
import { BaseResponseMetaDto } from './response-meta.dto.js';

export class ErrorResponseDto {
  @ApiProperty({ enum: [false], example: false })
  success!: false;

  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({ enum: Object.values(ERROR_CODES), example: ERROR_CODES.BAD_REQUEST })
  errorCode!: string;

  @ApiProperty({ type: LocalizedMessageDto, example: ERROR_MESSAGES.BAD_REQUEST })
  message!: LocalizedMessageDto;

  @ApiProperty({ type: [FieldValidationErrorDto], example: [] })
  errors!: FieldValidationErrorDto[];

  @ApiProperty({ type: BaseResponseMetaDto })
  meta!: BaseResponseMetaDto;
}
