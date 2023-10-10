<template>
	<div class='projectIndex'>
		<div class='base_info'>
			<el-descriptions
			    class="margin-top"
			    title="基本信息"
			    :column="4"
			    :size="size"
			    border
			  >
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          <el-icon :style="iconStyle">
			            <MessageBox />
			          </el-icon>
			          项目名称
			        </div>
			      </template>
			      {{ projectInfo.name }}
			    </el-descriptions-item>
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          <el-icon :style="iconStyle">
			            <user />
			          </el-icon>
			          项目负责人
			        </div>
			      </template>
			      {{ projectInfo.leader }}
			    </el-descriptions-item>
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          <el-icon :style="iconStyle">
			            <Files />
			          </el-icon>
			          项目描述
			        </div>
			      </template>
			      {{ projectInfo.desc }}
			    </el-descriptions-item>
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          <el-icon :style="iconStyle">
			            <Timer />
			          </el-icon>
			          项目创建时间
			        </div>
			      </template>
			      {{ projectInfo.create_time }}
			    </el-descriptions-item>
			  </el-descriptions>
		</div>
		<!-- <div class='data_info'>
			<el-row>
			    <el-col :span="24">
					<div></div>
				</el-col>
			  </el-row>
		</div> -->
	</div>
</template>

<script>
import {mapState} from 'vuex'
export default {
	data() {
		return {
		}
	},
	computed: {
		...mapState(['projectInfo'])
		
	},
	created() {
		
	}
}
</script>

<style>
	.projectIndex{
		margin: 10px;
		background-color: ghostwhite;
	}
	.base_info {
		padding: 10px;
	}
	.base_info {
		
	}
	.data_info {
		
	}

		
</style>
